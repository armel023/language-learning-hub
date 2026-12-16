import { Button, Chip, Stack, Typography } from "@mui/material";

interface ThemeFilterProps {
  themes: readonly string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

/** "Alle" + one chip per theme; multi-select, empty selection means all. */
export function ThemeFilter({ themes, selected, onChange }: ThemeFilterProps) {
  const toggle = (t: string) => onChange(selected.includes(t) ? selected.filter((x) => x !== t) : [...selected, t]);
  return (
    <Stack direction="row" flexWrap="wrap" gap={1}>
      <Chip
        label="Alle"
        color={selected.length === 0 ? "primary" : "default"}
        variant={selected.length === 0 ? "filled" : "outlined"}
        onClick={() => onChange([])}
      />
      {themes.map((t) => (
        <Chip
          key={t}
          label={t}
          color={selected.includes(t) ? "primary" : "default"}
          variant={selected.includes(t) ? "filled" : "outlined"}
          onClick={() => toggle(t)}
        />
      ))}
    </Stack>
  );
}

interface DeckButtonsProps {
  revealed: boolean;
  onToggleReveal: () => void;
  onNext: () => void;
}

export function DeckButtons({ revealed, onToggleReveal, onNext }: DeckButtonsProps) {
  return (
    <Stack direction="row" spacing={1} justifyContent="center">
      <Button variant="outlined" onClick={onToggleReveal}>
        {revealed ? "Beispiel verbergen" : "Beispiel zeigen"}
      </Button>
      <Button variant="contained" onClick={onNext}>
        Nächste Karte →
      </Button>
    </Stack>
  );
}

export function KeyboardHint() {
  return (
    <Typography variant="caption" color="text.secondary" textAlign="center">
      Tastatur: Leertaste = Beispiel, → = nächste Karte
    </Typography>
  );
}
