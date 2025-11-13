import svgPaths from "./svg-s4fwhz7q7i";

function Group() {
  return (
    <div
      className="absolute bottom-0 left-[2.457%] right-[2.457%] top-0"
      data-name="Group"
    >
      <svg
        className="block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 487 512"
      >
        <g id="Group">
          <path
            d={svgPaths.p8a15900}
            fill="var(--fill-0, black)"
            fillOpacity="0.04"
            id="Vector"
          />
        </g>
      </svg>
    </div>
  );
}

function Group1() {
  return (
    <div
      className="absolute bottom-0 contents left-[2.457%] right-[2.457%] top-0"
      data-name="Group"
    >
      <Group />
    </div>
  );
}

function Figures() {
  return (
    <div
      className="absolute left-0 overflow-clip size-[512px] top-0"
      data-name="FIGURES"
    >
      <Group1 />
    </div>
  );
}

function Group2() {
  return (
    <div
      className="absolute bottom-0 left-[2.001%] right-[2.001%] top-0"
      data-name="Group"
    >
      <svg
        className="block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 492 512"
      >
        <g id="Group">
          <path
            d={svgPaths.p4215680}
            fill="var(--fill-0, black)"
            fillOpacity="0.04"
            id="Vector"
          />
        </g>
      </svg>
    </div>
  );
}

function Group3() {
  return (
    <div
      className="absolute bottom-0 contents left-[2.001%] right-[2.001%] top-0"
      data-name="Group"
    >
      <Group2 />
    </div>
  );
}

function Figures1() {
  return (
    <div
      className="absolute left-[713px] overflow-clip size-[512px] top-0"
      data-name="FIGURES"
    >
      <Group3 />
    </div>
  );
}

function Group4() {
  return (
    <div
      className="absolute bottom-0 left-[2.457%] right-[2.457%] top-0"
      data-name="Group"
    >
      <svg
        className="block size-full"
        fill="none"
        preserveAspectRatio="none"
        viewBox="0 0 487 512"
      >
        <g id="Group">
          <path
            d={svgPaths.p3c58d400}
            fill="var(--fill-0, black)"
            fillOpacity="0.04"
            id="Vector"
          />
        </g>
      </svg>
    </div>
  );
}

function Group5() {
  return (
    <div
      className="absolute bottom-0 contents left-[2.457%] right-[2.457%] top-0"
      data-name="Group"
    >
      <Group4 />
    </div>
  );
}

function Figures2() {
  return (
    <div
      className="absolute left-[1426px] overflow-clip size-[512px] top-0"
      data-name="FIGURES"
    >
      <Group5 />
    </div>
  );
}

export default function Frame29() {
  return (
    <div className="relative size-full">
      <Figures />
      <Figures1 />
      <Figures2 />
    </div>
  );
}