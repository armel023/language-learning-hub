import { useMemo, useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import {
  Box,
  Button,
  Collapse,
  Divider,
  FormControlLabel,
  Grid,
  Paper,
  Stack,
  Switch,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";

import { DeckButtons, KeyboardHint, ThemeFilter } from "./DeckControls";
import { CARD_BAND, Teil3PictureCard } from "./Teil3PictureCard";
import { TEIL3_CARDS, TEIL3_CATEGORIES, type Teil3Card } from "./teil3Cards";
import { TEIL3_TEMPLATES } from "./teil3Templates";
import { useCardDeck } from "./useCardDeck";

function Practice() {
  const [categories, setCategories] = useState<string[]>([]);
  const [showNames, setShowNames] = useState(false);
  const pool = useMemo(
    () => (categories.length === 0 ? TEIL3_CARDS : TEIL3_CARDS.filter((c) => categories.includes(c.category))),
    [categories],
  );
  const { card, index, total, revealed, toggleReveal, next } = useCardDeck<Teil3Card>(pool);

  return (
    <Box>
      <Stack spacing={1.5} mb={3}>
        <ThemeFilter themes={TEIL3_CATEGORIES} selected={categories} onChange={setCategories} />
        <FormControlLabel
          control={<Switch checked={showNames} onChange={(e) => setShowNames(e.target.checked)} />}
          label="Namen auf der Karte anzeigen"
        />
      </Stack>

      {card && (
        <Stack spacing={2} alignItems="stretch" sx={{ maxWidth: 520, mx: "auto" }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Karte {index + 1} / {total}
          </Typography>

          <Teil3PictureCard key={card.id} image={card.image} name={card.name} showName={showNames || revealed} />

          <DeckButtons revealed={revealed} onToggleReveal={toggleReveal} onNext={next} />

          <Collapse in={revealed} unmountOnExit>
            <Paper variant="outlined" sx={{ p: 2 }} lang="de">
              <Typography variant="subtitle2" color="text.secondary" mb={1}>
                {card.name} · {card.category}
              </Typography>
              <Stack spacing={1.5} divider={<Divider flexItem />}>
                {card.requests.map((req, i) => (
                  <Box key={i}>
                    <Typography fontWeight={600}>A: {req.frage}</Typography>
                    {req.antworten.map((a, j) => (
                      <Typography key={j} color="text.secondary">
                        B: {a}
                      </Typography>
                    ))}
                  </Box>
                ))}
              </Stack>
            </Paper>
          </Collapse>

          <KeyboardHint />
        </Stack>
      )}
    </Box>
  );
}

function Templates() {
  return (
    <Grid container spacing={2}>
      {TEIL3_TEMPLATES.map((t) => (
        <Grid key={t.title} item xs={12} md={6}>
          <Box sx={{ border: "1px solid #111", bgcolor: "#fff", height: "100%", display: "flex", flexDirection: "column" }}>
            <Box sx={{ bgcolor: CARD_BAND, py: 1, textAlign: "center" }}>
              <Typography variant="h6" lineHeight={1.2} color="#111">
                A1 Sprechen
              </Typography>
              <Typography variant="caption" color="#111">
                Templates · {t.title}
              </Typography>
            </Box>
            <Stack spacing={1.5} sx={{ px: { xs: 2, sm: 4 }, py: 3, flex: 1 }} lang="de">
              {t.lines.map((line) => (
                <Typography key={line} sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" }, color: "#111" }}>
                  {line}
                </Typography>
              ))}
            </Stack>
            <Box sx={{ bgcolor: CARD_BAND, py: 1, textAlign: "center" }}>
              <Typography variant="body2" color="#111">
                Teil 3
              </Typography>
            </Box>
          </Box>
        </Grid>
      ))}
    </Grid>
  );
}

export function A1SprechenTeil3Page() {
  const [params, setParams] = useSearchParams();
  const view = params.get("view") === "vorlagen" ? "vorlagen" : "ueben";

  return (
    <Box>
      <Button component={RouterLink} to="/a1/sprechen" sx={{ mb: 1 }}>
        ← A1 Sprechen
      </Button>
      <Typography variant="h4" gutterBottom>
        A1 Sprechen Teil 3
      </Typography>
      <Typography color="text.secondary" mb={2}>
        Bitten formulieren und darauf reagieren. Formulieren Sie zur Bildkarte eine Bitte und reagieren Sie darauf.
        Dann vergleichen Sie mit dem Beispiel.
      </Typography>

      <Tabs
        value={view}
        onChange={(_, v: string) => setParams(v === "vorlagen" ? { view: "vorlagen" } : {}, { replace: true })}
        sx={{ mb: 3, borderBottom: 1, borderColor: "divider" }}
      >
        <Tab value="ueben" label="Üben" />
        <Tab value="vorlagen" label="Vorlagen" />
      </Tabs>

      {view === "ueben" ? <Practice /> : <Templates />}
    </Box>
  );
}
