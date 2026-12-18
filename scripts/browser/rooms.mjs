import { fixture } from "./vault-fixture.mjs";
export default async function rooms({ go, p, choose, assert, check, txt }) {
  const { files, requests } = await fixture(p);
  async function five() {
    for (let i = 0; i < 5; i++) {
      await p
        .getByText(new RegExp(" · " + (i + 1) + " / 5$"))
        .first()
        .waitFor();
      await p.locator(".choices button").first().click();
    }
  }
  await go("/studio?tool=rooms");
  await choose("Pass and play");
  await five();
  await choose("Player two ready");
  await five();
  await choose("Back to games");
  await choose("Play and share");
  await five();
  const link = await p.getByLabel("Challenge link").inputValue();
  await check();
  await p.goto(link);
  await choose("Accept challenge");
  await five();
  await choose("Back to games");
  await check();
  await go("/studio?tool=rooms");
  await p.getByLabel("Nickname").fill("Asa");
  await choose("Create mixed room");
  const code = await p.getByLabel("Room code").inputValue();
  await choose("Play room quiz");
  await five();
  await choose("Post my score");
  await txt("Score saved. See the room leaderboard.").waitFor();
  await choose("Back to games");
  await txt("1 · Asa").waitFor();
  await p.getByLabel("Share a study tip").fill("今日の言葉");
  await choose("Post message");
  await txt("Message posted.").waitFor();
  await choose("Leave room");
  await p.getByLabel("Nickname").fill("Kiri");
  await p.getByLabel("Invitation code").fill(code);
  await choose("Join room");
  await txt("今日の言葉").waitFor();
  await txt("1 · Asa").waitFor();
  await check();
  assert.ok(!JSON.stringify(requests).includes(code.slice(5)));
  assert.ok(!JSON.stringify(requests).includes("今日の言葉"));
  await choose("Delete room");
  await choose("Delete for everyone");
  await txt("Room deleted.").waitFor();
  assert.equal(files.size, 0);
}
