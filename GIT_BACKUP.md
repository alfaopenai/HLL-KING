GitHub Backup
=============

This project is prepared to be backed up to the GitHub repository:

  https://github.com/alfaopenai/HLL-KING

Quick Start (Windows PowerShell)
- Install Git (if needed):
  winget install --id Git.Git -e
- From the project root:
  pwsh -File tools/git-backup.ps1 -RemoteUrl "https://github.com/alfaopenai/HLL-KING.git" -Name "Your Name" -Email "you@example.com"

Quick Start (macOS/Linux)
- Ensure Git installed (brew install git / apt-get install git)
- From the project root:
  bash tools/git-backup.sh "https://github.com/alfaopenai/HLL-KING.git"

Notes
- The scripts will:
  - init the repo if needed
  - create an initial commit if there are staged changes
  - set branch to main
  - set or update remote origin
  - push to GitHub (you may be prompted to sign in)
- Recommended: authenticate via Git Credential Manager or a GitHub Personal Access Token (scope: repo).

