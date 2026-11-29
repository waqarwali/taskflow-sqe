# TaskFlow JMeter Load Test Results

## 1. Scope and target

- **Application:** TaskFlow Flask application.
- **Target endpoint:** `GET http://127.0.0.1:5000/login`
- **Why this endpoint:** The login page is a read-only server-rendered page. The route is defined as `@auth_bp.route('/login', methods=['GET', 'POST'])` in `app/routes/auth.py`, and a live request returned HTTP 200 before testing.
- **Not tested:** No third-party websites, no login form submission, no database writes.
- **Test plan:** `jmeter/TaskFlow_Load_Test.jmx`
- **JMeter:** Apache JMeter 5.6.3
- **Java:** JDK 17.0.12 (set through `JAVA_HOME`)
- **Test date:** 2026-11-29, approximately 18:18 GMT+05:00
- **Flask server:** An existing Flask development server was already running at `127.0.0.1:5000` (started from `run.py` in debug mode). It was not restarted or modified for these tests.

## 2. Test plan configuration

The JMX was corrected and rebuilt for CLI execution:

- **Thread Group:** `TaskFlow Load Test`
- **Concurrent users:** `${__P(threads,5)}` - defaults to **5** when `-Jthreads` is not supplied and accepts `-Jthreads=20` without editing the plan.
- **Ramp-up:** **1 second** (fixed in the JMX).
- **Think time:** **Constant Timer, 500 ms**, inside the Thread Group. It applies before each `GET /login` request.
- **Iterations per user:** **10** (`LoopController.loops = 10`).
- **HTTP Request Defaults:** `127.0.0.1`, port `5000`, protocol `http`.
- **HTTP Request:** `GET /login`, redirects followed, HTTP keep-alive enabled.
- **Response Assertion:** response code **equals 200**, attached directly to the login sampler.
- **On sample error:** `continue`.
- **GUI listeners:** None in the JMX. The raw JTL and HTML dashboard are produced through JMeter's non-GUI `-l` and `-e -o` options.

### Concurrency correction

The previous JTL files used a 5-second ramp-up and had no think time. Each virtual user completed its 10 requests in a few milliseconds, so the next user had not started yet and the JTL recorded a maximum of only **1 active thread**. That run did not demonstrate overlapping load.

The corrected plan uses a **1-second ramp-up** and a **500 ms Constant Timer**. All users start within one second, and each user stays active for roughly five seconds (10 iterations x 500 ms think time plus request time). Their executions therefore overlap. The new JTL files record maximum active thread counts of **5** and **20**, matching the configured user counts.

The thread count remains parameterized through `${__P(threads,5)}`. The ramp-up is intentionally fixed at 1 second so both runs use the same overlap window.

### Other configuration points preserved

- 10 iterations per user.
- The existing `GET /login` sampler.
- The existing HTTP 200 Response Assertion.
- No Flask application code, Selenium tests, or Postman files were modified.

## 3. Execution commands

Both runs used JMeter non-GUI mode. The local machine's PowerShell `PATH` was missing `C:\Windows\System32`, which caused `jmeter.bat` to fail with `'findstr' is not recognized` and `Not able to find Java executable or version`. Prepending `C:\Windows\System32` and setting `JAVA_HOME` to the installed JDK 17 fixed this without reinstalling JMeter or Java.

The old JTL and HTML report were removed before each run because JMeter's `-e -o` option requires the report directory to be absent or empty. The `-l` option then writes a fresh JTL.

### 5-user run

```powershell
$env:PATH = "C:\Windows\System32;C:\Windows;" + $env:PATH
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"

Remove-Item -LiteralPath "C:\sqe_project\taskflow\jmeter\results_5_users.jtl" -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "C:\sqe_project\taskflow\jmeter\report_5_users" -Recurse -Force -ErrorAction SilentlyContinue

& "C:\Tools\apache-jmeter-5.6.3\bin\jmeter.bat" -n `
  -t "C:\sqe_project\taskflow\jmeter\TaskFlow_Load_Test.jmx" `
  -l "C:\sqe_project\taskflow\jmeter\results_5_users.jtl" `
  -e -o "C:\sqe_project\taskflow\jmeter\report_5_users" `
  -Jthreads=5 `
  -j "C:\sqe_project\taskflow\jmeter\jmeter_5_users.log"
```

### 20-user run

```powershell
$env:PATH = "C:\Windows\System32;C:\Windows;" + $env:PATH
$env:JAVA_HOME = "C:\Program Files\Java\jdk-17"

Remove-Item -LiteralPath "C:\sqe_project\taskflow\jmeter\results_20_users.jtl" -Force -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "C:\sqe_project\taskflow\jmeter\report_20_users" -Recurse -Force -ErrorAction SilentlyContinue

& "C:\Tools\apache-jmeter-5.6.3\bin\jmeter.bat" -n `
  -t "C:\sqe_project\taskflow\jmeter\TaskFlow_Load_Test.jmx" `
  -l "C:\sqe_project\taskflow\jmeter\results_20_users.jtl" `
  -e -o "C:\sqe_project\taskflow\jmeter\report_20_users" `
  -Jthreads=20 `
  -j "C:\sqe_project\taskflow\jmeter\jmeter_20_users.log"
```

**Rerun note:** JMeter's `-e -o` option requires the report directory to be absent or empty. Delete or rename the old `report_*` directory before rerunning, or use a new directory name. JMeter also writes a `jmeter.log` in the directory it is launched from; the commands above use `-j` to write a per-run log instead.

## 4. Actual results

Both runs completed successfully. The response-time and throughput values below are from JMeter's generated `report_*/statistics.json`; the JTL files independently confirm the sample counts, response codes, thread counts, and observed concurrency.

| Metric | 5 users | 20 users |
|---|---:|---:|
| Configured users | 5 | 20 |
| Ramp-up | 1 s | 1 s |
| Think time (Constant Timer) | 500 ms | 500 ms |
| Iterations per user | 10 | 10 |
| Total samples | 50 | 200 |
| Unique JMeter threads | 5 | 20 |
| Samples per thread | 10 | 10 |
| Average response time | 3.46 ms | 3.79 ms |
| Median response time | 3.00 ms | 3.00 ms |
| Minimum response time | 2.00 ms | 1.00 ms |
| Maximum response time | 23.00 ms | 33.00 ms |
| Throughput | 9.50 requests/s | 37.02 requests/s |
| Error rate | 0.00% | 0.00% |
| HTTP 200 samples | 50 / 50 | 200 / 200 |
| Maximum observed active threads | **5** | **20** |
| Samples recorded at maximum concurrency | 43 / 50 | 166 / 200 |
| 90th percentile | 4.00 ms | 5.00 ms |
| 95th percentile | 5.00 ms | 6.95 ms |
| 99th percentile | 23.00 ms | 32.89 ms |
| Received throughput | 14.76 KB/s | 57.55 KB/s |
| Sent throughput | 1.14 KB/s | 4.45 KB/s |

### Per-run validation

- **5-user run:** 5 unique JMeter thread names, exactly 10 samples per thread, **50 total samples**, all response codes **200**, 0 failures and 0 assertion failures. The JTL's `allThreads` and `grpThreads` columns both reach a maximum of **5**, and 43 of the 50 samples were recorded while all 5 users were active.
- **20-user run:** 20 unique JMeter thread names, exactly 10 samples per thread, **200 total samples**, all response codes **200**, 0 failures and 0 assertion failures. The JTL's `allThreads` and `grpThreads` columns both reach a maximum of **20**, and 166 of the 200 samples were recorded while all 20 users were active.
- **Concurrency verdict:** the new JTL files show overlapping execution and reach the configured user count in both runs. This resolves the earlier defect where the maximum observed active thread count was only 1.

## 5. Comparison

- **Throughput increased by about 3.90x** when moving from 5 to 20 users (9.50 to 37.02 requests/s), while the configured user count increased 4x (5 to 20) and total samples increased 4x (50 to 200).
- **Average response time rose slightly**, from 3.46 ms to 3.79 ms (about +9.5%). The median stayed at 3.00 ms, and the maximum rose from 23 ms to 33 ms.
- **Concurrency now scales with the configured user count:** the maximum observed active threads rose from 5 to 20, with 43/50 and 166/200 samples recorded at full concurrency. The old runs never exceeded 1 active thread.
- **Error rate remained 0.00%** in both runs. Every sample returned HTTP 200 and passed the response-code assertion.

**Overall:** the login page remained responsive at both load levels, all requests succeeded, and the JTL files now demonstrate genuine overlapping virtual-user activity. The 20-user run completed with no errors and substantially higher throughput. Because the 500 ms Constant Timer dominates each iteration, the measured throughput reflects the configured think time rather than the server's maximum capacity; this test demonstrates concurrency and basic stability, not a capacity ceiling.

## 6. Artifacts

| Path | Description |
|---|---|
| `jmeter/TaskFlow_Load_Test.jmx` | Reusable parameterized JMeter test plan |
| `jmeter/results_5_users.jtl` | Raw results for the 5-user run |
| `jmeter/results_20_users.jtl` | Raw results for the 20-user run |
| `jmeter/report_5_users/index.html` | HTML dashboard for the 5-user run |
| `jmeter/report_20_users/index.html` | HTML dashboard for the 20-user run |
| `jmeter/jmeter_5_users.log` | JMeter log for the 5-user run |
| `jmeter/jmeter_20_users.log` | JMeter log for the 20-user run |
| `jmeter/jmeter_results_summary.md` | This summary document |

The HTML reports also contain `statistics.json`, charts, and per-request tables generated by JMeter.

## 7. Limitations

- Only one execution per load level was performed; there was no warm-up or repeated-run averaging, so the numbers are indicative rather than statistically robust.
- The target was the Flask **development server** in debug mode, not a production WSGI server such as Gunicorn. Absolute response times and throughput are not production capacity figures.
- Only the login page `GET /login` was tested. The login POST flow, authenticated dashboard, static assets, and database-heavy pages were not included.
- Tests ran over the local loopback interface, so no real network latency was involved.
- JMeter and the Flask server shared the same machine, so CPU and memory contention could affect results.
- The 5-user and 20-user percentiles are based on only 50 and 200 samples respectively; small changes in a few samples can shift the 90th, 95th, and 99th percentile values.
- The 500 ms Constant Timer is think time. It keeps each JMeter thread alive long enough for executions to overlap, but it also spaces each user's requests about 500 ms apart, so the measured throughput is governed by the timer rather than the server's maximum request rate.
- The JTL `allThreads` and `grpThreads` values count active JMeter threads, including time spent waiting in the Constant Timer. They demonstrate overlapping user sessions, not necessarily simultaneous in-flight HTTP requests; actual request overlap is brief because each response takes only a few milliseconds.
- The 5-user run records 43 of 50 samples at maximum concurrency and the 20-user run records 166 of 200 because the ramp-up and the final iteration create short start and finish tails. The maximum still reaches the configured user count in both runs.
- The JMeter console summariser and the HTML report calculate throughput over slightly different windows, so their rounded values differ. This summary uses the HTML report's `statistics.json` values for response time and throughput, and uses the JTL files for sample counts, response codes, thread counts, and observed concurrency.

## 8. Git and application changes

- `.gitignore` does **not** exclude `jmeter/`. The JMX, JTL files, HTML reports, logs, and this summary are currently untracked and would be included if `git add jmeter` were run.
- No commit was made.
- No Flask application code, routes, database, Selenium tests, or Postman collection were modified. Only the JMeter test plan was replaced and the JMeter artifacts were created.
- A pre-existing modification to `requirements.txt` was present in the working tree and was not touched by this work.
