# Security Policy

## Reporting a Vulnerability
Please **do not** open a public issue for security vulnerabilities or malicious skill reports.

Instead, report it privately via **GitHub Security Advisories** (`Security` tab -> `Report a vulnerability`) on `Yonas-L/yoncraft`.

Include:
- Affected file or skill entry
- Steps to reproduce or evidence
- Potential impact and suggested fix (if known)

## Supply-Chain Policy
`yoncraft` intentionally forbids auto-installing arbitrary skills from search results. Any PR proposing an external skill in `skills/yoncraft/skills.yaml` must reference an exact verified repository and provide a safe fallback.

## Supported Versions
| Version | Supported |
| :--- | :--- |
| `1.x` | Yes |
