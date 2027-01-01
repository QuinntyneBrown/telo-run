const block = '[a-z][a-z0-9]*(-[a-z0-9]+)*';
const part = '[a-z0-9]+(-[a-z0-9]+)*';

export default {
  extends: ['stylelint-config-standard-scss'],
  rules: {
    'selector-class-pattern': [
      `^${block}(__${part})?(--${part})?$`,
      { message: 'Use BEM: block__element--modifier' },
    ],
  },
};
