import React from 'react';
import { Container, Typography, Box, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Add as AddIcon } from '@mui/icons-material';

const TeamsDebug: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Teams Debug Page
        </Typography>
        <Typography variant="body1" color="text.secondary">
          This is a debug version of the Teams page to test if rendering works.
        </Typography>
      </Box>

      <Button
        variant="contained"
        startIcon={<AddIcon />}
        onClick={() => navigate('/teams/new')}
      >
        Create New Team
      </Button>

      <Box sx={{ mt: 4 }}>
        <Typography>If you can see this, the Teams route is working!</Typography>
      </Box>
    </Container>
  );
};

export default TeamsDebug;