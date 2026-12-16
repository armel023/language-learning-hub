import { Link as RouterLink } from "react-router-dom";
import { Box, Card, CardActionArea, CardContent, Chip, Grid, Stack, Typography } from "@mui/material";

import { A1_MODULES } from "./a1Spec";

export function A1HomePage() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        A1 — Start Deutsch 1
      </Typography>
      <Typography color="text.secondary" mb={3}>
        A1 exam practice is being planned. Choose a module to see what it will cover.
      </Typography>

      <Grid container spacing={2}>
        {A1_MODULES.map((m) => (
          <Grid key={m.skill} item xs={12} sm={6}>
            <Card variant="outlined">
              <CardActionArea component={RouterLink} to={`/a1/${m.skill}`}>
                <CardContent>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="h6">{m.label}</Typography>
                    {m.teile.some((t) => t.path) ? (
                      <Chip size="small" color="success" label={`${m.teile.filter((t) => t.path).length}/${m.teile.length} ready`} />
                    ) : (
                      <Chip size="small" label="Coming soon" />
                    )}
                  </Stack>
                  <Typography color="text.secondary">{m.summary}</Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
