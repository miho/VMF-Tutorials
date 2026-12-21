const paths: Record<string, string> = {
    board: "M4 4h16v16H4zM12 4v16M7 8h2M7 12h2M15 8h2",
    pause: "M9 5v14M15 5v14",
    resume: "M6 4l13 8L6 20z",
    previous: "M5 5v14M19 5 9 12l10 7z",
    next: "M19 5v14M5 5l10 7-10 7z",
    swap: "M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4",
    shield: "M12 3 4 6v5q0 7 8 10 8-3 8-10V6zM8.5 12l2.5 2.5 4.5-5",
    Start: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM10 8.5l5 3.5-5 3.5Z",
    Task: "M5 4h14q1 0 1 1v14q0 1-1 1H5q-1 0-1-1V5q0-1 1-1ZM8 12l3 3 5-6",
    Decision: "M12 2 22 12 12 22 2 12ZM9.8 9.5c.6-3 5.2-2.6 4.7.4-.2 1.5-2.5 1.4-2.5 3M12 16h.01",
    End: "M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM9.5 9.5h5v5h-5Z",
    undo: "M9 5 4 10l5 5M4 10h10q6 0 6 6v2",
    redo: "M15 5l5 5-5 5m5-5H10q-6 0-6 6v2",
    pencil: "M4 20l4-1L20 7l-3-3L5 16ZM14 7l3 3",
    moon: "M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z",
    sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
    new: "M5 3h9l5 5v13H5ZM14 3v6h5M9 14h6m-3-3v6",
    open: "M3 19V5h7l2 3h8v3M3 19h16l3-8H6Z",
    save: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
    external: "M6 18 18 6H7m11 0v11",
    pointer: "M5 3l15 10-7 1-3 7Z",
    hand: "M7 12V6a1.6 1.6 0 1 1 3.2 0v4-6a1.6 1.6 0 1 1 3.2 0v6-5a1.6 1.6 0 1 1 3.2 0v6-4a1.6 1.6 0 1 1 3.2 0v7q0 7-7 7-4 0-6-3L3 12q-1-3 2-2l2 2",
    connect: "M7 17h5q3 0 3-3v-4q0-3 3-3M7 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM22 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z",
    minus: "M5 12h14", plus: "M5 12h14M12 5v14",
    fit: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
    trash: "M4 6h16M9 6V3h6v3m3 0-1 15H7L6 6m4 4v7m4-7v7",
    check: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6",
    alert: "M12 3 2 21h20ZM12 10v4m0 3h.01",
    arrow: "M4 12h16m-6-6 6 6-6 6",
    book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
    code: "M7 6l-6 6 6 6m10-12 6 6-6 6M14 4l-4 16",
    sliders: "M4 7h7m5 0h4M4 17h3m5 0h8M11 5h5v4h-5zM7 15h5v4H7z",
    grip: "M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1",
};

export function icon(name: string) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="${name === 'grip' ? 2.9 : 1.8}" stroke-linecap="round" stroke-linejoin="round">
        <path d="${paths[name]}"/></svg>`;
}
