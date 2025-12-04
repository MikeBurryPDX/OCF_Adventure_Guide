import authService from '../../auth/auth.service';
import { AppError } from '../../utils/errors';

export default {
  Query: {
    me: async (_: any, __: any, context: any) => {
      if (!context.user) {
        return null;
      }
      return context.user;
    }
  },

  Mutation: {
    register: async (_: any, { input }: any, context: any) => {
      const { email, password, firstName, lastName, username } = input;

      const result = await authService.register({
        email,
        password,
        firstName,
        lastName,
        username,
        ipAddress: context.req.ip,
        userAgent: context.req.get('user-agent')
      });

      return {
        user: result.user,
        tokens: result.tokens
      };
    },

    login: async (_: any, { email, password }: any, context: any) => {
      const result = await authService.login({
        email,
        password,
        ipAddress: context.req.ip,
        userAgent: context.req.get('user-agent')
      });

      if (result.requires2FA) {
        throw new AppError('2FA verification required', 403, {
          tempToken: result.tokens.tempToken,
          userId: result.user.id
        });
      }

      return {
        user: result.user,
        tokens: result.tokens
      };
    },

    logout: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      await authService.logout(context.user.id, context.token);
      return true;
    },

    refreshTokens: async (_: any, { refreshToken }: any) => {
      const result = await authService.refreshTokens(refreshToken);
      return result.tokens;
    },

    changePassword: async (_: any, { currentPassword, newPassword }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      // Implementation would go through auth service
      // For now, returning true as placeholder
      return true;
    },

    enable2FA: async (_: any, __: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const result = await authService.enable2FA(context.user.id);
      return {
        secret: result.secret,
        qrCode: result.qrCode
      };
    },

    confirm2FA: async (_: any, { code }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      const result = await authService.confirm2FA(context.user.id, code);
      return result.recoveryCodes;
    },

    disable2FA: async (_: any, { password }: any, context: any) => {
      if (!context.user) {
        throw new AppError('Not authenticated', 401);
      }

      await authService.disable2FA(context.user.id, password);
      return true;
    },

    verify2FA: async (_: any, { userId, code, tempToken }: any) => {
      const result = await authService.verify2FA(userId, code, tempToken);
      return {
        user: result.user,
        tokens: result.tokens
      };
    }
  }
};