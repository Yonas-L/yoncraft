# Security Policy

## Reporting a Vulnerability
Please **do not** open a public issue for security vulnerabilities or malicious skill reports.

Instead, report it privately via **GitHub Security Advisories** (`Security` tab -> `Report a vulnerability`) on `Yonas-L/yoncraft`.

Include:
- Affected file or skill entry
- Steps to reproduce or evidence
- Potential impact and suggested fix (if known)

## Supply-Chain Policy
`yoncraft` forbids auto-installing skills from search results. Any PR proposing an external skill in `skills/yoncraft/skills.yaml` must:

- Identify the exact verified source repository.
- Pin and review a full commit SHA before recommending an install.
- Mark the skill's scope and provide a fallback when it is optional.
- Require explicit user approval before installation.

Search results are discovery only; they are never install sources.

## Supported Versions
| Version | Supported |
| :--- | :--- |
| `1.x` | Yes |
