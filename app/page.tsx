import { Hero } from "@/features/home/hero";
import { SignatureSystems } from "@/features/home/signature-systems";
import { AudiencePaths } from "@/features/home/audience-paths";
import { MapPreview } from "@/features/home/map-preview";
import { CoverageNotice } from "@/features/home/coverage-notice";

export default function HomePage() {
  return (
    <>
      <Hero />
      <SignatureSystems />
      <AudiencePaths />
      <MapPreview />
      <CoverageNotice />
    </>
  );
}
