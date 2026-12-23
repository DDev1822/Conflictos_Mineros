import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { loadObservatoryData } from "@/lib/content";
import { getLatestPublicMiningCut } from "@/lib/mining-classification";

export const dynamic = "force-static";

export async function GET() {
  const size = { width: 1200, height: 627 };
  const data = loadObservatoryData();
  const { selection } = getLatestPublicMiningCut(data);
  if (!selection) throw new Error("Falta el corte público de conflictos sociales mineros");
  const [reinfo] = [...data.reinfoTerritorialSnapshots].sort((a, b) => b.cutoffDate.localeCompare(a.cutoffDate));
  const format = new Intl.NumberFormat("es-PE").format;
  const date = reinfo.cutoffDate.split("-").reverse().join("/");
  // Renderizar el fondo local en un formato compatible con ImageResponse durante la exportación.
  const background = await sharp(path.join(process.cwd(), "public/multimedia/backgrounds/portada-dialogo-territorial.webp"))
    .resize(size.width, size.height)
    .png()
    .toBuffer();
  const backgroundUrl = `data:image/png;base64,${background.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#072b3d",
          color: "#f7f1e7",
          fontFamily: "Arial, sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            ...size,
            backgroundImage: `url(${backgroundUrl})`,
          }}
        />

        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            ...size,
            display: "flex",
            backgroundImage:
              "linear-gradient(90deg, rgba(4,35,50,0.98) 0%, rgba(4,35,50,0.93) 40%, rgba(4,35,50,0.72) 62%, rgba(4,35,50,0.12) 100%)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            height: "100%",
            padding: "46px 62px 34px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", width: 720 }}>
            <div
              style={{
                display: "flex",
                color: "#ef8f50",
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: 2.2,
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              Observatorio de Conflictos Mineros del Perú
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                fontFamily: "Georgia, serif",
                fontSize: 62,
                fontWeight: 700,
                lineHeight: 1.04,
                letterSpacing: -1.8,
              }}
            >
              <span>Conflictos mineros del</span>
              <span>Perú: análisis académico,</span>
              <span>territorial y relacional.</span>
            </div>

            <div
              style={{
                display: "flex",
                width: 660,
                marginTop: 18,
                color: "#dbe5e8",
                fontSize: 20,
                lineHeight: 1.42,
              }}
            >
              Base académica navegable de conflictos, normas, actores,
              territorios, minería ilegal y alternativas de política pública.
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            {[
              ["CONFLICTOS SOCIALES MINEROS", format(selection.totalRegistered), "casos registrados"],
              ["REINFO Y LEY MAPE", format(reinfo.totalRegistered), `inscripciones vigentes al ${date}`],
              ["MADRE DE DIOS", `${format(data.madreDiosDevastation.documentedTotal.hectares)} ha`, "pérdida regional acumulada"],
            ].map(([label, value, caption]) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  width: 250,
                  minHeight: 112,
                  padding: "15px 17px",
                  border: "1px solid rgba(214,230,234,0.34)",
                  background: "rgba(3,38,53,0.86)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    color: "#ef8f50",
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: 1.15,
                  }}
                >
                  {label}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: 10,
                    color: "#f09a5c",
                    fontFamily: "Georgia, serif",
                    fontSize: 30,
                    fontWeight: 700,
                  }}
                >
                  {value}
                </div>
                <div
                  style={{
                    display: "flex",
                    marginTop: 2,
                    color: "#c9d7da",
                    fontSize: 12,
                  }}
                >
                  {caption}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
