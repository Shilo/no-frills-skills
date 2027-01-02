---
name: finish
description: Commit, merge or open a pull request, and clean up. Only when the user calls this skill by name.
disable-model-invocation: true
---

Bring this session's work to where the project wants it and leave the user nothing to chase. Repair conflicts and failed checks yourself. Do it alone: no new features, and no other skills, agents, or reviews unless the project requires them.

1. **Choose merge or pull request.** The project's rules and branch protection come first. Never skip a required review or approval: this command is not one. Then the first that fits:
   - What the user said, such as `merge`, `pr`, or `push`.
   - Others work in the repository, or own it: pull request.
   - The user's work usually goes straight into the target branch: merge.
   - Unclear: pull request. Without a host for one, keep the branch and ask.

2. **Commit** only this session's changes. Add the newest target branch and run the project's checks.

3. **Land** exactly what you checked, never others' unfinished commits unasked. If the target moved, repeat step 2.
   - Merge: push, deploy, or release only if the user or the rules say so.
   - Pull request: open it. Merge it only if they say so. Until then, keep the branch.

   After a push, wait for its checks.

4. **Clean up** this session's branch, worktree, and temporary files, even if the app made them, nothing of others. First prove the changes are in the target, also after a squash. Keep what no command can rebuild, such as ignored notes. Never force a refused command.

5. **Report** where the work is, what is open, and what the user must do. Close the session only if their instructions ask for it and nothing is left for them.
