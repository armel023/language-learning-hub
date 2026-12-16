import { Box, Typography } from "@mui/material";

// Recreates the printed Sprechen Teil 2 card: green "Thema" band, big bold word, green
// "Sprechen Teil 2" band. Rendered rather than cropped from the source sheets so every card has
// the same size and the theme label is always correct.

const BAND = "#c6f6d5";

interface Props {
  theme: string;
  word: string;
}

export function Teil2WordCard({ theme, word }: Props) {
  // Scale the word to the card width so long words ("Arbeitszeit", "Restaurant") still fit on one line.
  const wordSize = `${Math.min(22, 150 / Math.max(word.length, 1))}cqw`;

  return (
    <Box
      sx={{
        containerType: "inline-size",
        width: "100%",
        maxWidth: 420,
        mx: "auto",
        aspectRatio: "1 / 1",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#fff",
        border: "1px solid #111",
        boxShadow: 2,
        userSelect: "none",
      }}
    >
      <Box sx={{ bgcolor: BAND, py: "2.2cqw", textAlign: "center" }}>
        <Typography component="div" sx={{ fontSize: "4.6cqw", color: "#111" }}>
          Thema: {theme}
        </Typography>
      </Box>
      <Box sx={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", px: "4cqw" }}>
        <Typography
          component="div"
          lang="de"
          sx={{
            fontFamily: '"Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif',
            fontWeight: 800,
            fontSize: wordSize,
            letterSpacing: "-0.01em",
            color: "#111",
            whiteSpace: "nowrap",
            lineHeight: 1,
          }}
        >
          {word}
        </Typography>
      </Box>
      <Box sx={{ bgcolor: BAND, py: "2.2cqw", textAlign: "center" }}>
        <Typography component="div" sx={{ fontSize: "3.6cqw", color: "#111" }}>
          Sprechen Teil 2
        </Typography>
      </Box>
    </Box>
  );
}
