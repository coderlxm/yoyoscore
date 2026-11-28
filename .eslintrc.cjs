/* eslint-env node */
module.exports = {
  root: true,
  'extends': [
    'plugin:vue/vue3-essential',
    'eslint:recommended'
  ],
  parserOptions: {
    ecmaVersion: 'latest'
  },
  overrides: [
    {
      files: ['src/domain/**/*.js', 'src/stores/**/*.js'],
      env: { browser: false, es2021: true }
    },
    {
      files: ['scripts/**/*.js', 'tests/**/*.js'],
      env: { node: true, es2021: true }
    }
  ]
}
