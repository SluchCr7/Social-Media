const test = require("node:test");
const assert = require("node:assert/strict");

process.env.ACCESS_TOKEN_SECRET = "api-docs-test-access-secret";
process.env.REFRESH_TOKEN_SECRET = "api-docs-test-refresh-secret";
process.env.DOMAIN_NAME = "http://localhost:3000";
process.env.NODE_ENV = "test";

const app = require("../app");
const { server } = require("../Config/socket");

test("Swagger UI and the OpenAPI document are served by the API", async (t) => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));

  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const [uiResponse, specResponse] = await Promise.all([
    fetch(`${baseUrl}/api-docs/`),
    fetch(`${baseUrl}/api-docs.json`),
  ]);
  const uiHtml = await uiResponse.text();
  const spec = await specResponse.json();

  assert.equal(uiResponse.status, 200);
  assert.match(uiHtml, /swagger-ui/);
  assert.equal(specResponse.status, 200);
  assert.equal(spec.openapi, "3.0.3");
  assert.equal(spec.servers[0].url, "/api");
  assert.ok(Object.keys(spec.paths).length >= 100);
  assert.ok(spec.paths["/auth/login"].post);
  assert.ok(spec.paths["/admin/system/cleanup"].post.security);
  assert.equal(spec.components.securitySchemes.accessToken.in, "cookie");

  const sameOriginResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { Origin: baseUrl },
  });
  assert.equal(sameOriginResponse.status, 200);
  await sameOriginResponse.body.cancel();

  const foreignOriginResponse = await fetch(`${baseUrl}/api/auth/logout`, {
    method: "POST",
    headers: { Origin: "https://untrusted.example" },
  });
  assert.equal(foreignOriginResponse.status, 403);
  await foreignOriginResponse.body.cancel();
});
