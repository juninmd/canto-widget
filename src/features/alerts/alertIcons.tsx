const base = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const ZapIcon = () => (
  <svg data-icon="zap" {...base}>
    <path d="M13 2.5 5 13.5h6.5L10.5 21.5l8.5-11.5h-6.8z" />
  </svg>
);

/** Two arrows apart to enlarge, facing each other to go back. */
export const ReadingSizeIcon = ({ open }: { open: boolean }) => (
  <svg {...base}>
    <path d={open ? "M20 9h-5V4M15 9l6-6M4 15h5v5M9 15l-6 6" : "M15 4h5v5M20 4l-6 6M9 20H4v-5M4 20l6-6"} />
  </svg>
);

export const PlaceIcon = () => (
  <svg data-icon="place" {...base}>
    <path d="M12 21.5S5 15.5 5 10a7 7 0 0 1 14 0c0 5.5-7 11.5-7 11.5z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const ClashIcon = () => (
  <svg data-icon="clash" {...base}>
    <path d="M12 3.5 21.5 20h-19zM12 10v4.5M12 17.200v.1" />
  </svg>
);
