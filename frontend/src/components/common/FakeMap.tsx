type FakeMapProps = {
  overlayText?: string;
};

function FakeMap({ overlayText }: FakeMapProps) {
  return (
    <div
      className="map-preview relative"
      role="img"
      aria-label="Map preview with rental listings"
    >
      {overlayText && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-950/35 px-6 text-center">
          <p className="rounded-lg bg-slate-950/70 px-4 py-3 text-base font-semibold text-white shadow-lg">
            {overlayText}
          </p>
        </div>
      )}
      <span className="map-road map-road--one" />
      <span className="map-road map-road--two" />
      <span className="map-road map-road--three" />
      <span className="map-label map-label--one">City centre</span>
      <span className="map-label map-label--two">Park</span>
      <span className="map-pin map-pin--one">PLN 3,400</span>
      <span className="map-pin map-pin--two">PLN 2,900</span>
      <span className="map-pin map-pin--three">PLN 3,100</span>
    </div>
  );
}

export default FakeMap;
