// build.js
const esbuild = require("esbuild");
const path = require("path");

const baseSettings = {
    entryPoints: ["src/index.ts"],
    bundle: true,
    outdir: "public/cjs",
    format: "cjs",
    target: ["esnext", "node22"],
    tsconfig: "tsconfig.json",
    globalName: "global",
    minify: false,
    keepNames: true,
    sourcemap: true,
    splitting: false,
    chunkNames: "chunks/[name]-[hash]",
    plugins: [],
    external: ["qcobjects"],
};

const cjsSettings = { ...baseSettings,
    outdir: "public/cjs",
    format: "cjs",
    outExtension: {
        ".js": ".cjs"
    },
    platform: "node",
};

const esmSettings = { ...baseSettings,
    outdir: "public/esm",
    format: "esm",
    outExtension: {
        ".js": ".mjs"
    },
    platform: "browser",
};

const browserSettings = { ...baseSettings,
    outdir: "public/browser",
    format: "iife",
    platform: "browser",
    outExtension: {
        ".js": ".js"
    },
    globalName: "QCObjectsServiceGithub",
};

const logError = (e) => { console.log(e); process.exit(1); };

esbuild.build(cjsSettings).catch(logError);
esbuild.build(esmSettings).catch(logError);
esbuild.build(browserSettings).catch(logError);
