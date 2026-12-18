import { fixture } from "./vault-fixture.mjs";
export default async function account({ p, go, txt, choose, assert, check }) {
  const { files, requests, direct } = await fixture(p);
  await go("/studio?tool=account");
  await p.evaluate(() =>
    localStorage.setItem("nihongolearn:v1:word:privateSample", "on"),
  );
  await p.reload();
  await choose("Create a private account");
  const key = await p.getByLabel("Account code").inputValue();
  assert.match(key, /^NL-[a-f0-9]{64}$/);
  await p.getByLabel("I saved my private code").check();
  await choose("Create and upload encrypted copy");
  await txt("Account created. Your encrypted backup is saved.").waitFor();
  assert.equal(files.size, 1);
  assert.ok(!JSON.stringify(requests).includes(key.slice(3)));
  assert.ok(!JSON.stringify(requests).includes("privateSample"));
  assert.ok(
    !(await p.evaluate(() => JSON.stringify(localStorage))).includes(key),
  );
  await check();
  await choose("Sign out");
  await p.evaluate(() => {
    localStorage.clear();
    localStorage.setItem("nihongolearn:v1:word:another", "on");
  });
  await p.reload();
  await p.getByLabel("Account code").fill(key);
  await choose("Sign in");
  await txt("Signed in").waitFor();
  await choose("Sync now");
  await txt(
    "Sync complete. Both copies include the merged progress.",
  ).waitFor();
  assert.equal(
    await p.evaluate(() =>
      localStorage.getItem("nihongolearn:v1:word:privateSample"),
    ),
    "on",
  );
  await p.getByText(/In the cloud · 0 answers · 2 saved words/).waitFor();
  assert.equal(
    (await direct({ ...requests[0], version: '"stale"' })).status,
    409,
  );
  assert.equal(
    (await direct(requests[0], "https://elsewhere.test")).status,
    403,
  );
  assert.equal(
    (await direct({ ...requests[0], proof: "malformed" })).status,
    400,
  );
  assert.equal(
    (await direct({ ...requests[0], area: "room", payload: "a".repeat(61000) }))
      .status,
    413,
  );
  await choose("Delete cloud account");
  await choose("Permanently delete online copy");
  await txt("Cloud account removed. Local work is still here.").waitFor();
  assert.equal(files.size, 0);
  await check();
}
