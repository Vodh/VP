/* ===== CONTENT: edit everything here. Layout code lives in assets/site.js ===== */

/* ADDING A PROJECT (also what to tell an AI when asking it to add one):
   Before adding, the AI must ask the owner two questions:
     1) tag: "AI-assisted" or "Hand-coded"
     2) starred: true (listed first, and shown on the Home page) or false
   Optional: status: "Completed" adds a Completed badge and filter.
   Also needed: title, description, tech[], github (link), optional demo, image ("" for none). */
/* ADDING A CERTIFICATE: the AI must ask whether to star it (starred: true or false).
   Put the image in the data folder and set image: "data/your-file.png" (or .jpg). */

const DATA = {
  person: {
    name: "Vilohit Pandey",
    headline: "Learning. Experimenting. Creating.",
    intro: "First-year AIML student exploring the world of technology.",
    email: "" // e.g. "name@example.com" shows an Email button on the About page
  },
  socialLinks: [
    { label: "GitHub",   url: "https://github.com/Vodh", primary: true },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/vilohitp/", primary: true },
    { label: "VSCO",     url: "https://vsco.co/vilohitp/gallery", primary: false }
  ],
  projects: [
    {
      title: "Conway's Game of Life",
      description: "A Python implementation of Conway's Game of Life, a cellular automaton where simple rules produce complex patterns and behaviour. Developed independently.",
      tech: ["Python", "NumPy"],
      github: "https://github.com/Vodh/numpy-conways-game-of-life",
      demo: "",
      tag: "Hand-coded",
      starred: true,       // true = listed first and shown on Home
      status: "Completed",
      image: "",
      visual: "life"       // "life" shows the animated grid instead of an image
    }
    ,{
      title: "Transaction Manager",
      description: "A simple transaction manager site to manage your daily expenses.",
      tech: [],
      github: "https://github.com/Vodh/transactions",
      demo: "https://vodh.github.io/transactions/",
      tag: "AI-assisted",
      starred: false,
      status: "Completed",
      image: "",
      visual: ""
    }
  ],
  skills: [
    { group: "Languages", items: [{ name: "Python", level: "Intermediate" }, { name: "C", level: "Basic" }] },
    { group: "Libraries", items: [{ name: "NumPy" }, { name: "Matplotlib", level: "Basic" }] },
    { group: "Concepts", items: [{ name: "Object-Oriented Programming", level: "Basic" }] }
  ],
  learningItems: [],
  hobbies: [
    { name: "Photography", note: "Shared on VSCO", url: "https://vsco.co/vilohitp/gallery" },
    { name: "Badminton", note: "" }
  ],
  certifications: [
    { name: "Image Steganography Workshop CTF", issuer: "PES University", note: "Scored 205 points and captured 22 flags.", date: "11 Nov 2026", url: "", image: "data/image-steganography-workshop.jpg", starred: false }
  ]
};
