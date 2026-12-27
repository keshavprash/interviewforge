Interview timer behavior:
- The server calculates remaining time from the persisted `sessionStartedAt` and `timeLimitSeconds` fields.
- Fetching the next question completes an expired session.
- Answer submission rejects expired sessions and generates the final report.
- The frontend countdown is a display convenience; the server remains authoritative.
