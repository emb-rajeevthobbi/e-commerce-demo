## Why an Instruction file (vs. Prompt file or Skill)

Prompt files are for one-off repeatable tasks, such as generating release notes, while skills support multi-step specialized workflows with scripts or resources. Persistent coding rules for every backend route belong in an instruction file with `applyTo` scoping so they stay lightweight and always active.