import { Box, Typography } from "@mui/material";

// Recreates the printed Sprechen Teil 3 card: green "Sprechen Teil 3" band, drawing, green name band.
// The drawing is cropped from the source sheet; the bands are drawn here so every card is the same
// size and the name can be hidden (exam style) or shown.

export const CARD_BAND = "#c6f6d5";

interface Props {
  image: string;
  name: string;
  showName: boolean;
}

export function Teil3PictureCard({ image, name, showName }: Props) {
  return (
    <Box
      sx={{
        containerType: "inline-size",
        width: "100%",
        maxWidth: 420,
        mx: "auto",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#fff",
        border: "1px solid #111",
        boxShadow: 2,
        userSelect: "none",
      }}
    >
      <Box sx={{ bgcolor: CARD_BAND, py: "2.2cqw", textAlign: "center" }}>
        <Typography component="div" sx={{ fontSize: "3.6cqw", color: "#111" }}>
          Sprechen Teil 3
        </Typography>
      </Box>
      <Box
        component="img"
        src={image}
        alt={showName ? name : "Bildkarte"}
        draggable={false}
        sx={{ display: "block", width: "100%", aspectRatio: "1 / 1", objectFit: "contain" }}
      />
      <Box sx={{ bgcolor: CARD_BAND, py: "2.6cqw", textAlign: "center", minHeight: "12cqw" }}>
        <Typography
          component="div"
          lang="de"
          sx={{ fontSize: "5.4cqw", color: "#111", visibility: showName ? "visible" : "hidden" }}
        >
          {name}
        </Typography>
      </Box>
    </Box>
  );
}
