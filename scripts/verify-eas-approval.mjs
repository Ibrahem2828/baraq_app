const action = process.argv[2];
const approved = (name) => process.env[name]?.trim().toLowerCase() === "true";

const fail = (message) => {
  console.error(`BLOCKED BY APPROVAL: ${message}`);
  process.exit(1);
};

if (!action || !["staging", "preview", "production", "submit", "update"].includes(action)) {
  fail("use staging, preview, production, submit, or update.");
}

if (!approved("EAS_EXTERNAL_UPLOAD_APPROVED")) {
  fail("EAS_EXTERNAL_UPLOAD_APPROVED=true is required before uploading a build, update, or submission artifact.");
}

if (action === "preview" && !approved("PRODUCTION_INTERNAL_TEST_APPROVED")) {
  fail("Preview currently targets the production API. PRODUCTION_INTERNAL_TEST_APPROVED=true is required for non-destructive internal testing.");
}

if ((action === "production" || action === "update" || action === "submit") && !approved("PRODUCTION_RELEASE_APPROVED")) {
  fail("PRODUCTION_RELEASE_APPROVED=true is required for production operations.");
}

if (action === "submit" && !approved("EAS_SUBMIT_APPROVED")) {
  fail("EAS_SUBMIT_APPROVED=true is required before store submission.");
}

console.log(`Approval gate passed for ${action}.`);
