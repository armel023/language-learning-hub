import { Link as RouterLink, useParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Stack,
  Typography,
} from "@mui/material";

import { findA1Module, type A1Teil } from "./a1Spec";

function TeilTileContent({ t }: { t: A1Teil }) {
  return (
    <CardContent>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
        <Typography variant="h6">Teil {t.teil}</Typography>
        {!t.path && <Chip size="small" label="Coming soon" />}
      </Stack>
      <Typography color="text.secondary">{t.description}</Typography>
    </CardContent>
  );
}

export function A1ModulePage() {
  const { skill } = useParams();
  const module = findA1Module(skill);

  if (!module) {
    return (
      <Box>
        <Alert severity="warning" sx={{ mb: 2 }}>
          Unknown A1 module.
        </Alert>
        <Button component={RouterLink} to="/a1">
          Back to A1
        </Button>
      </Box>
    );
  }

  const anyAvailable = module.teile.some((t) => t.path);

  return (
    <Box>
      <Button component={RouterLink} to="/a1" sx={{ mb: 1 }}>
        ← A1
      </Button>
      <Typography variant="h4" gutterBottom>
        A1 {module.label}
      </Typography>
      <Typography color="text.secondary" mb={2}>
        {module.summary}
      </Typography>
      {!anyAvailable && (
        <Alert severity="info" sx={{ mb: 3 }}>
          Placeholder: this module is not implemented yet.
        </Alert>
      )}

      <Grid container spacing={2}>
        {module.teile.map((t) => (
          <Grid key={t.teil} item xs={12} sm={6}>
            {t.path ? (
              <Card variant="outlined" sx={{ height: "100%" }}>
                <CardActionArea component={RouterLink} to={t.path} sx={{ height: "100%" }}>
                  <TeilTileContent t={t} />
                </CardActionArea>
              </Card>
            ) : (
              <Card variant="outlined" sx={{ height: "100%", opacity: 0.7 }}>
                <TeilTileContent t={t} />
              </Card>
            )}
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
