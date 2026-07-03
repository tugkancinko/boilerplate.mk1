import { Card, CardContent, Grid, Typography } from '@mui/material';
import { useMsal } from '@azure/msal-react';

export function HomePage() {
  const { accounts } = useMsal();
  const name = accounts[0]?.name ?? 'Kullanıcı';

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>
          Hoş geldiniz, {name}
        </Typography>
        <Typography color="text.secondary">
          Bu boilerplate; React + MUI, .NET Web API, PostgreSQL ve Microsoft Entra ID ile
          hazırlanmıştır. Sol menüden örnek Ürünler modülünü inceleyebilirsiniz.
        </Typography>
      </Grid>
      {[
        { title: 'Responsive', body: 'MUI breakpoint sistemi ile tüm ekran boyutlarına uyumlu.' },
        { title: 'Servis Katmanlı', body: 'Controller minimum kod, iş mantığı Application katmanında.' },
        { title: 'Güvenli', body: 'Entra ID (OAuth2 + PKCE) ile kimlik doğrulama.' },
      ].map((card) => (
        <Grid item xs={12} sm={6} md={4} key={card.title}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                {card.title}
              </Typography>
              <Typography color="text.secondary">{card.body}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
