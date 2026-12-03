// Conventional Commits — docs/engineering/GIT_WORKFLOW.md
export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [2, 'always', ['mobile', 'api', 'shared', 'db', 'docs', 'repo']],
    'body-max-line-length': [1, 'always', 120],
  },
}
