---
type: deployment
created: 2026-12-03
description: Production deploy record. The domain moved to a cold build of 4fa8940 on 2026-12-03; rollback to 0e3a2a6 was tested.
generated:
  by: DevOps Engineer/deepseek-v4.1-flash
  at: 2026-12-03T12:45:00Z
---

# Production deployment

## Current

| Field          | Value                                                          |
| -------------- | -------------------------------------------------------------- |
| Environment    | production                                                     |
| Vercel project | `grapheway` (`prj_26A1F1y4gLxRGAS4DqXrI2JNdOI3`)               |
| Domain         | `https://grapheway.6yte96.me/`                                 |
| Deployment     | `dpl_8uQboHX1FjB4dUq8XH4keR5ncfFt` (`grapheway-jj5798aeq`)     |
| Commit         | `4fa8940` on `main`                                            |
| Status         | `Ready` (cold build, build cache unavailable, 36s)             |
| Deployed at    | 2026-12-03T07:28:30Z                                           |
| Method         | `vercel redeploy <failed deployment> --environment production` |
| Checks         | P1 to P12 pass (step 2 handoff, Evidence)                      |

## Previous (rollback target)

| Field      | Value                                                                                  |
| ---------- | -------------------------------------------------------------------------------------- |
| Deployment | `dpl_DQbqXb658QLGLrZhHyeyn9LAD64K` (`grapheway-gm5mzt1d9`)                             |
| Commit     | `0e3a2a6` on `main`                                                                    |
| Status     | `Ready`, was production until 2026-12-03T07:28Z                                        |
| Serves     | `/.well-known/agent` as `application/octet-stream`, `/.well-known/agent.json` as `404` |

## Rollback

``` sh
npx vercel promote https://grapheway-gm5mzt1d9-usmani391s-projects.vercel.app
```

Tested 2026-12-03T07:32:02Z: promotion completed in 4s, the domain served
`application/octet-stream` and a `404` for `.json` (the pre-fix state). The
recovered deployment was promoted back at 07:32:21Z in 3s and P4/P5 returned to
pass.

Rollback is a promote, not a rebuild: nothing is built, the alias moves. Re-run
P4, P5, P9 and P11 after any promote. Never leave the domain on a build that
fails them.

## Failed build, for the record

`dpl_DZhJN1A9wndxWPsdPd3rGTQjqCbk` (`grapheway-qr5it6xoa`), commit `4fa8940`,
`Error` at 2026-12-03T06:53Z after 15s. `next/font/google` loader TypeError.
Never received the alias; the domain kept serving `gm5mzt1d9`. See [2026-12-03
stale production](../incidents/2026-12-03-stale-production.md).
