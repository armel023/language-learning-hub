import { useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { Box, Button, Collapse, Paper, Stack, Typography } from "@mui/material";

import { DeckButtons, KeyboardHint, ThemeFilter } from "./DeckControls";
import { Teil2WordCard } from "./Teil2WordCard";
import { TEIL2_CARDS, TEIL2_THEMES } from "./teil2Cards";
import { useCardDeck } from "./useCardDeck";

export function A1SprechenTeil2Page() {
  // Empty selection = all themes.
  const [themes, setThemes] = useState<string[]>([]);
  const pool = useMemo(
    () => (themes.length === 0 ? TEIL2_CARDS : TEIL2_CARDS.filter((c) => themes.includes(c.theme))),
    [themes],
  );
  const { card, index, total, revealed, toggleReveal, next } = useCardDeck(pool);

  return (
    <Box>
      <Button component={RouterLink} to="/a1/sprechen" sx={{ mb: 1 }}>
        ← A1 Sprechen
      </Button>
      <Typography variant="h4" gutterBottom>
        A1 Sprechen Teil 2
      </Typography>
      <Typography color="text.secondary" mb={2}>
        Um Informationen bitten und Informationen geben. Bilden Sie mit dem Wort auf der Karte eine Frage und
        beantworten Sie sie laut. Dann vergleichen Sie mit dem Beispiel.
      </Typography>

      <Box mb={3}>
        <ThemeFilter themes={TEIL2_THEMES} selected={themes} onChange={setThemes} />
      </Box>

      {card && (
        <Stack spacing={2} alignItems="stretch" sx={{ maxWidth: 520, mx: "auto" }}>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Karte {index + 1} / {total}
          </Typography>

          <Teil2WordCard key={card.id} theme={card.theme} word={card.word} />

          <DeckButtons revealed={revealed} onToggleReveal={toggleReveal} onNext={next} />

          <Collapse in={revealed} unmountOnExit>
            <Paper variant="outlined" sx={{ p: 2 }}>
              <Stack spacing={1.5}>
                {card.examples.map((ex, i) => (
                  <Box key={i} lang="de">
                    <Typography fontWeight={600}>A: {ex.frage}</Typography>
                    <Typography color="text.secondary">B: {ex.antwort}</Typography>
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
