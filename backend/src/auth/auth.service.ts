import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import qrcode from 'qrcode';
import crypto from 'crypto';
import knex from '../database/db';
import { User, Session, LoginDto, RegisterDto, TokenPayload } from '../models/auth.types';
import { AppError } from '../utils/errors';
import { redisClient } from '../services/redis';
import appleSignin from 'apple-signin-auth';

export class AuthService {
  private readonly saltRounds = 10;
  private readonly tokenBlacklist = 'token:blacklist:';
  private readonly sessionPrefix = 'session:';

  /**
   * Register a new user
   */
  async register(data: RegisterDto): Promise<{ user: User; tokens: any }> {
    const { email, password, firstName, lastName, username } = data;

    // Check if user already exists
    const existingUser = await knex('users')
      .where('email', email)
      .orWhere('username', username)
      .first();

    if (existingUser) {
      throw new AppError('User already exists with this email or username', 409);
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, this.saltRounds);

    // Create user
    const [user] = await knex('users')
      .insert({
        email,
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        username,
        display_name: `${firstName} ${lastName}`,
        role: 'visitor', // Default role after registration
        profile_visibility: 'public',
        location_visibility: 'crew_only',
        contact_visibility: 'private',
        searchable: true,
        is_active: true
      })
      .returning('*');

    // Remove password from response
    delete user.password_hash;

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Create session
    await this.createSession(user.id, tokens.accessToken, tokens.refreshToken, data.ipAddress, data.userAgent);

    return { user, tokens };
  }

  /**
   * Login user
   */
  async login(data: LoginDto): Promise<{ user: User; tokens: any; requires2FA?: boolean }> {
    const { email, password, ipAddress, userAgent } = data;

    // Get user
    const user = await knex('users')
      .where('email', email)
      .first();

    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check if account is active
    if (!user.is_active) {
      throw new AppError('Account is disabled', 403);
    }

    if (user.is_banned) {
      throw new AppError('Account is banned', 403);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Check if 2FA is enabled
    if (user.two_factor_enabled) {
      // Generate temporary token for 2FA verification
      const tempToken = this.generateTempToken(user.id);
      return {
        user: { id: user.id } as User,
        tokens: { tempToken },
        requires2FA: true
      };
    }

    // Update last login
    await knex('users')
      .where('id', user.id)
      .update({
        last_login_at: knex.fn.now(),
        last_login_ip: ipAddress
      });

    // Remove password from response
    delete user.password_hash;
    delete user.two_factor_secret;

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Create session
    await this.createSession(user.id, tokens.accessToken, tokens.refreshToken, ipAddress, userAgent);

    return { user, tokens };
  }

  /**
   * Verify 2FA code
   */
  async verify2FA(userId: string, code: string, tempToken: string): Promise<{ user: User; tokens: any }> {
    // Verify temp token
    try {
      const payload = jwt.verify(tempToken, process.env.JWT_SECRET!) as any;
      if (payload.userId !== userId || payload.type !== 'temp') {
        throw new AppError('Invalid token', 401);
      }
    } catch (error) {
      throw new AppError('Invalid or expired token', 401);
    }

    // Get user
    const user = await knex('users')
      .where('id', userId)
      .first();

    if (!user || !user.two_factor_enabled) {
      throw new AppError('2FA not enabled', 400);
    }

    // Verify TOTP code
    const verified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: code,
      window: 2
    });

    if (!verified) {
      throw new AppError('Invalid 2FA code', 401);
    }

    // Remove sensitive data
    delete user.password_hash;
    delete user.two_factor_secret;

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Create session
    await this.createSession(user.id, tokens.accessToken, tokens.refreshToken);

    return { user, tokens };
  }

  /**
   * Enable 2FA for user
   */
  async enable2FA(userId: string): Promise<{ secret: string; qrCode: string }> {
    const user = await knex('users')
      .where('id', userId)
      .first();

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Generate secret
    const secret = speakeasy.generateSecret({
      name: `${process.env.TWO_FACTOR_APP_NAME} (${user.email})`
    });

    // Save secret temporarily (user must verify before it's fully enabled)
    await knex('users')
      .where('id', userId)
      .update({
        two_factor_secret: secret.base32
      });

    // Generate QR code
    const qrCode = await qrcode.toDataURL(secret.otpauth_url!);

    return {
      secret: secret.base32,
      qrCode
    };
  }

  /**
   * Confirm 2FA setup
   */
  async confirm2FA(userId: string, code: string): Promise<{ recoveryCodes: string[] }> {
    const user = await knex('users')
      .where('id', userId)
      .first();

    if (!user || !user.two_factor_secret) {
      throw new AppError('2FA setup not initiated', 400);
    }

    // Verify code
    const verified = speakeasy.totp.verify({
      secret: user.two_factor_secret,
      encoding: 'base32',
      token: code,
      window: 2
    });

    if (!verified) {
      throw new AppError('Invalid 2FA code', 401);
    }

    // Generate recovery codes
    const recoveryCodes = Array.from({ length: 10 }, () =>
      crypto.randomBytes(4).toString('hex').toUpperCase()
    );

    // Hash recovery codes for storage
    const hashedCodes = recoveryCodes.map(code =>
      crypto.createHash('sha256').update(code).digest('hex')
    );

    // Enable 2FA and save recovery codes
    await knex('users')
      .where('id', userId)
      .update({
        two_factor_enabled: true,
        recovery_codes: JSON.stringify(hashedCodes)
      });

    return { recoveryCodes };
  }

  /**
   * Disable 2FA
   */
  async disable2FA(userId: string, password: string): Promise<void> {
    const user = await knex('users')
      .where('id', userId)
      .first();

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new AppError('Invalid password', 401);
    }

    // Disable 2FA
    await knex('users')
      .where('id', userId)
      .update({
        two_factor_enabled: false,
        two_factor_secret: null,
        recovery_codes: null
      });
  }

  /**
   * Refresh tokens
   */
  async refreshTokens(refreshToken: string): Promise<{ tokens: any }> {
    try {
      // Verify refresh token
      const payload = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as TokenPayload;

      // Check if token is blacklisted
      const isBlacklisted = await redisClient.get(`${this.tokenBlacklist}${refreshToken}`);
      if (isBlacklisted) {
        throw new AppError('Token has been revoked', 401);
      }

      // Get user
      const user = await knex('users')
        .where('id', payload.userId)
        .first();

      if (!user || !user.is_active) {
        throw new AppError('User not found or inactive', 401);
      }

      // Get session
      const session = await knex('sessions')
        .where('user_id', payload.userId)
        .where('refresh_token', refreshToken)
        .where('is_active', true)
        .first();

      if (!session) {
        throw new AppError('Session not found', 401);
      }

      // Blacklist old refresh token
      await this.blacklistToken(refreshToken);

      // Generate new tokens
      const tokens = await this.generateTokens(user);

      // Update session
      await knex('sessions')
        .where('id', session.id)
        .update({
          token: tokens.accessToken,
          refresh_token: tokens.refreshToken,
          expires_at: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
        refresh_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      });

      return { tokens };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  /**
   * Logout user
   */
  async logout(userId: string, token: string): Promise<void> {
    // Blacklist current token
    await this.blacklistToken(token);

    // Deactivate all sessions for this user
    await knex('sessions')
      .where('user_id', userId)
      .update({ is_active: false });

    // Clear Redis sessions
    const pattern = `${this.sessionPrefix}${userId}:*`;
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  }

  /**
   * Logout from all devices
   */
  async logoutAll(userId: string): Promise<void> {
    // Get all active sessions
    const sessions = await knex('sessions')
      .where('user_id', userId)
      .where('is_active', true);

    // Blacklist all tokens
    for (const session of sessions) {
      if (session.token) await this.blacklistToken(session.token);
      if (session.refresh_token) await this.blacklistToken(session.refresh_token);
    }

    // Deactivate all sessions
    await knex('sessions')
      .where('user_id', userId)
      .update({ is_active: false });

    // Clear Redis sessions
    const pattern = `${this.sessionPrefix}${userId}:*`;
    const keys = await redisClient.keys(pattern);
    if (keys.length > 0) {
      await redisClient.del(...keys);
    }
  }

  /**
   * Handle OAuth login/registration
   */
  async handleOAuthLogin(
    provider: 'apple' | 'google' | 'facebook',
    providerId: string,
    email: string,
    firstName?: string,
    lastName?: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{ user: User; tokens: any; isNewUser: boolean }> {
    const providerIdField = `${provider}_id`;

    // Check if user exists with this provider ID
    let user = await knex('users')
      .where(providerIdField, providerId)
      .first();

    let isNewUser = false;

    if (!user) {
      // Check if user exists with the same email
      user = await knex('users')
        .where('email', email)
        .first();

      if (user) {
        // Link the OAuth provider to existing user
        await knex('users')
          .where('id', user.id)
          .update({
            [providerIdField]: providerId,
            updated_at: knex.fn.now()
          });
      } else {
        // Create new user
        isNewUser = true;
        [user] = await knex('users')
          .insert({
            email,
            [providerIdField]: providerId,
            first_name: firstName || '',
            last_name: lastName || '',
            display_name: `${firstName || ''} ${lastName || ''}`.trim() || email.split('@')[0],
            role: 'visitor',
            email_verified: true, // OAuth providers verify emails
            profile_visibility: 'public',
            location_visibility: 'crew_only',
            contact_visibility: 'private',
            searchable: true,
            is_active: true
          })
          .returning('*');
      }
    }

    // Check if account is active
    if (!user.is_active) {
      throw new AppError('Account is disabled', 403);
    }

    if (user.is_banned) {
      throw new AppError('Account is banned', 403);
    }

    // Update last login
    await knex('users')
      .where('id', user.id)
      .update({
        last_login_at: knex.fn.now(),
        last_login_ip: ipAddress
      });

    // Remove sensitive data
    delete user.password_hash;
    delete user.two_factor_secret;

    // Generate tokens
    const tokens = await this.generateTokens(user);

    // Create session
    await this.createSession(user.id, tokens.accessToken, tokens.refreshToken, ipAddress, userAgent);

    return { user, tokens, isNewUser };
  }

  /**
   * Verify Apple ID token
   */
  async verifyAppleToken(
    idToken: string,
    nonce?: string
  ): Promise<{ sub: string; email?: string; name?: { firstName?: string; lastName?: string } }> {
    try {
      const clientId = process.env.APPLE_CLIENT_ID;

      if (!clientId) {
        throw new AppError('Apple OAuth not configured', 500);
      }

      // Verify the identity token with Apple
      const payload = await appleSignin.verifyIdToken(idToken, {
        audience: clientId,
        nonce: nonce // Optional nonce for additional security
      });

      return {
        sub: payload.sub, // Apple user ID
        email: payload.email,
        name: payload.email_verified ? {
          firstName: (payload as any).given_name,
          lastName: (payload as any).family_name
        } : undefined
      };
    } catch (error: any) {
      throw new AppError(`Apple token verification failed: ${error.message}`, 401);
    }
  }

  /**
   * Generate JWT tokens
   */
  private async generateTokens(user: User): Promise<any> {
    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      staffType: user.staff_type
    };

    // Add unique identifiers to prevent duplicate tokens
    const accessTokenPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      jti: crypto.randomBytes(16).toString('hex')
    };

    const refreshTokenPayload = {
      ...payload,
      iat: Math.floor(Date.now() / 1000),
      jti: crypto.randomBytes(16).toString('hex')
    };

    const accessToken = jwt.sign(accessTokenPayload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_EXPIRES_IN || '15m'
    } as any);

    const refreshToken = jwt.sign(refreshTokenPayload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
    } as any);

    return {
      accessToken,
      refreshToken,
      expiresIn: 900, // 15 minutes in seconds
      tokenType: 'Bearer'
    };
  }

  /**
   * Generate temporary token for 2FA
   */
  private generateTempToken(userId: string): string {
    return jwt.sign(
      { userId, type: 'temp' },
      process.env.JWT_SECRET!,
      { expiresIn: '5m' }
    );
  }

  /**
   * Create session
   */
  private async createSession(
    userId: string,
    accessToken: string,
    refreshToken: string,
    ipAddress?: string,
    userAgent?: string
  ): Promise<void> {
    await knex('sessions').insert({
      user_id: userId,
      token: accessToken,
      refresh_token: refreshToken,
      ip_address: ipAddress,
      user_agent: userAgent,
      expires_at: new Date(Date.now() + 15 * 60 * 1000), // 15 minutes
      refresh_expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      is_active: true
    });

    // Store in Redis for fast lookup
    await redisClient.setex(
      `${this.sessionPrefix}${userId}:${refreshToken}`,
      7 * 24 * 60 * 60, // 7 days
      JSON.stringify({ ipAddress, userAgent })
    );
  }

  /**
   * Blacklist token
   */
  private async blacklistToken(token: string): Promise<void> {
    const decoded = jwt.decode(token) as any;
    if (decoded && decoded.exp) {
      const ttl = decoded.exp - Math.floor(Date.now() / 1000);
      if (ttl > 0) {
        await redisClient.setex(`${this.tokenBlacklist}${token}`, ttl, '1');
      }
    }
  }
}

export default new AuthService();