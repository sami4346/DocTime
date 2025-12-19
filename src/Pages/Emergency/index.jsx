import React from 'react';
import { Container, Typography, Box, List, ListItem, ListItemIcon, ListItemText, Button } from '@mui/material';
import { LocalHospital, Phone, Warning, MedicalServices, AccessTime } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export default function EmergencyPage() {
  const navigate = useNavigate();

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Box textAlign="center" mb={4}>
        <Warning color="error" sx={{ fontSize: 60 }} />
        <Typography variant="h3" component="h1" gutterBottom color="error">
          Emergency Assistance
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          If you're experiencing a medical emergency, please call immediately:
        </Typography>
        
        <Button 
          variant="contained" 
          color="error" 
          size="large" 
          startIcon={<Phone />}
          href="tel:999"
          sx={{ my: 3, py: 2, px: 4, fontSize: '1.2rem' }}
        >
          Call 999 (Emergency Services)
        </Button>
      </Box>

      <Box sx={{ backgroundColor: '#fff8f8', p: 4, borderRadius: 2, mb: 4 }}>
        <Typography variant="h5" gutterBottom sx={{ fontWeight: 'bold', color: '#d32f2f' }}>
          What to do in an emergency:
        </Typography>
        <List>
          <ListItem>
            <ListItemIcon sx={{ minWidth: 40 }}>
              <LocalHospital color="error" />
            </ListItemIcon>
            <ListItemText 
              primary="Stay Calm" 
              secondary="Take a deep breath and try to remain as calm as possible." 
            />
          </ListItem>
          <ListItem>
            <ListItemIcon sx={{ minWidth: 40 }}>
              <Phone color="error" />
            </ListItemIcon>
            <ListItemText 
              primary="Call Emergency Services" 
              secondary="Dial 999 immediately and clearly explain the situation." 
            />
          </ListItem>
          <ListItem>
            <ListItemIcon sx={{ minWidth: 40 }}>
              <MedicalServices color="error" />
            </ListItemIcon>
            <ListItemText 
              primary="Follow Instructions" 
              secondary="Carefully follow the instructions given by the emergency operator." 
            />
          </ListItem>
          <ListItem>
            <ListItemIcon sx={{ minWidth: 40 }}>
              <AccessTime color="error" />
            </ListItemIcon>
            <ListItemText 
              primary="Don't Delay" 
              secondary="In case of severe symptoms like chest pain, difficulty breathing, or severe bleeding, seek immediate help without delay." 
            />
          </ListItem>
        </List>
      </Box>

      <Box sx={{ backgroundColor: '#f0f7ff', p: 4, borderRadius: 2 }}>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>
          Non-emergency medical assistance:
        </Typography>
        <Typography paragraph>
          If this is not an emergency but you need medical advice, you can:
        </Typography>
        <Button 
          variant="outlined" 
          color="primary" 
          onClick={() => navigate('/symptom-checker')}
          sx={{ mr: 2, mb: 2 }}
        >
          Use Symptom Checker
        </Button>
        <Button 
          variant="outlined" 
          color="primary"
          onClick={() => navigate('/doctors')}
        >
          Book a Doctor's Appointment
        </Button>
      </Box>

      <Box mt={4} textAlign="center">
        <Typography variant="body2" color="text.secondary">
          Remember: In case of emergency, always call 999 first before trying other options.
        </Typography>
      </Box>
    </Container>
  );
}
