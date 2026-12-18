import configRecommended from "./recommended.js";
import configRecommendedVue from "./recommended-vue.js";
import configRecommendedTS from "./recommended-ts.js";
import configRecommendedVueTS from "./recommended-vue-ts.js";

import ruleAlignComments from "./rules/align-comments.js";
import ruleArrowBlockNewline from "./rules/arrow-block-newline.js";
import ruleAssignmentParenthesis from "./rules/assignment-parenthesis.js";
import ruleConsecutiveLineComments from "./rules/consecutive-line-comments.js";
import ruleConst from "./rules/const.js";
import ruleConstructorVariables from "./rules/constructor-variables.js";
import ruleConstantsComments from "./rules/constants-comments.js";
import ruleContextualCommentRatio from "./rules/contextual-comment-ratio.js";
import ruleContextualCommentSyntax from "./rules/contextual-comment-syntax.js";
import ruleEnforceOptional from "./rules/enforce-optional.js";
import ruleExplicitPromiseReturn from "./rules/explicit-promise-return.js";
import ruleHeaderCheck from "./rules/header-check.js";
import ruleHeaderCommentsCheck from "./rules/header-comments-check.js";
import ruleIfConditionStyle from "./rules/if-condition-style.js";
import ruleImportGroupComment from "./rules/import-group-comment.js";
import ruleImportGroupOrder from "./rules/import-group-order.js";
import ruleJsdocAlignParams from "./rules/jsdoc-align-params.js";
import ruleJsdocCheckIndentation from "./rules/jsdoc-check-indentation.js";
import ruleJsdocCheckOptionalParams from "./rules/jsdoc-check-optional-params.js";
import ruleJsdocDescriptionMultiline from "./rules/jsdoc-description-multiline.js";
import ruleJsdocDescriptionOnly from "./rules/jsdoc-description-only.js";
import ruleJsdocEnforceAccess from "./rules/jsdoc-enforce-access.js";
import ruleJsdocEnforceClassdesc from "./rules/jsdoc-enforce-classdesc.js";
import ruleJsdocNoParamReturn from "./rules/jsdoc-no-param-return.js";
import ruleJsdocRequireDescriptionUppercase from "./rules/jsdoc-require-description-uppercase.js";
import ruleJsdocDescriptionLength from "./rules/jsdoc-description-length.js";
import ruleJsdocTypedefAlign from "./rules/jsdoc-typedef-align.js";
import ruleJsdocUnionSpacing from "./rules/jsdoc-union-spacing.js";
import ruleJsonBlockSpacing from "./rules/json-block-spacing.js";
import ruleJsdocPromiseChainVariables from "./rules/jsdoc-promise-chain-variables.js";
import ruleLocalFunctionPrefix from "./rules/local-function-prefix.js";
import ruleLoggerArguments from "./rules/logger-arguments.js";
import ruleMethodsNaming from "./rules/methods-naming.js";
import ruleMethodsOrdering from "./rules/methods-ordering.js";
import ruleMultilineCommentEndBackslash from "./rules/multiline-comment-end-backslash.js";
import ruleNewlineAfterSwitchCase from "./rules/newline-after-switch-case.js";
import ruleNoAsync from "./rules/no-async.js";
import ruleNoCamelCase from "./rules/no-camel-case.js";
import ruleNoEarlyReturn from "./rules/no-early-return.js";
import ruleNoExtraLineWithinFunction from "./rules/no-extra-line-within-function.js";
import ruleNoInitBeforePromiseChain from "./rules/no-init-before-promise-chain.js";
import ruleNoInlineFunctionInTernary from "./rules/no-inline-function-in-ternary.js";
import ruleNoMultilineChainedDeclarations from "./rules/no-multiline-chained-declarations.js";
import ruleNoNestedPromises from "./rules/no-nested-promises.js";
import ruleNoUselessTemplateLiterals from "./rules/no-useless-template-literals.js";
import ruleNoVarInBlocks from "./rules/no-var-in-blocks.js";
import ruleObjectMultiline from "./rules/object-multiline.js";
import ruleNoShortParameters from "./rules/no-short-parameters.js";
import ruleNoReturnOnlyInterface from "./rules/no-return-only-interface.js";
import ruleNoSnakeCase from "./rules/no-snake-case.js";
import ruleNoUnderscorePrefix from "./rules/no-underscore-prefix.js";
import ruleOneSpaceAfterOperator from "./rules/one-space-after-operator.js";
import ruleOptionalArgumentsComments from "./rules/optional-arguments-comments.js";
import rulePrivateMethodsOrder from "./rules/private-methods-order.js";
import rulePromiseAllNaming from "./rules/promise-all-naming.js";
import rulePromiseChainStyle from "./rules/promise-chain-style.js";
import ruleRegexInConstructor from "./rules/regex-in-constructor.js";
import ruleTernaryOperatorStyle from "./rules/ternary-operator-style.js";
import ruleTernaryParenthesis from "./rules/ternary-parenthesis.js";
import ruleTimeConstantComment from "./rules/time-constant-comment.js";
import ruleTwoLinesBetweenClassMembers from "./rules/two-lines-between-class-members.js";
import ruleTypesBlockOrder from "./rules/types-block-order.js";
import ruleVariableNames from "./rules/variable-names.js";
import ruleVueAttributeComma from "./rules/vue-attribute-comma.js";
import ruleVueAttributeLinebreak from "./rules/vue-attribute-linebreak.js";
import ruleVueClassAttributeLast from "./rules/vue-class-attribute-last.js";
import ruleVueClassShorthandMaxLen from "./rules/vue-class-shorthand-max-len.js";
import ruleVueComputedOrder from "./rules/vue-computed-order.js";
import ruleVueDataComment from "./rules/vue-data-comment.js";
import ruleVueDefineComponent from "./rules/vue-define-component.js";
import ruleVueEmitsOrder from "./rules/vue-emits-order.js";
import ruleVueEventListenerJsdoc from "./rules/vue-event-listener-jsdoc.js";
import ruleVueEventListenerSection from "./rules/vue-event-listener-section.js";
import ruleVueHeaderCheck from "./rules/vue-header-check.js";
import ruleVueHtmlIndent from "./rules/vue-html-indent.js";
import ruleVueHtmlQuotes from "./rules/vue-html-quotes.js";
import ruleVueMethodsSeparator from "./rules/vue-methods-separator.js";
import ruleVueNameProp from "./rules/vue-name-prop.js";
import ruleVueNoComponentClassShorthand from "./rules/vue-no-component-class-shorthand.js";
import ruleVueNoMixedClass from "./rules/vue-no-mixed-class.js";
import ruleVueNoMixedClassShorthand from "./rules/vue-no-mixed-class-shorthand.js";
import ruleVueNoMultilineObjectShorthand from "./rules/vue-no-multiline-object-shorthand.js";
import ruleVueNoNameOption from "./rules/vue-no-name-option.js";
import ruleVueNoRegexData from "./rules/vue-no-regex-data.js";
import ruleVuePiniaActionSingleParameter from "./rules/vue-pinia-action-single-parameter.js";
import ruleVuePropsDeclarationLineBreak from "./rules/vue-props-declaration-line-break.js";
import ruleVuePropsDeclarationMultiline from "./rules/vue-props-declaration-multiline.js";
import ruleVuePropsDeclarationOrder from "./rules/vue-props-declaration-order.js";
import ruleVueRefCase from "./rules/vue-ref-case.js";
import ruleVueSetupGroupComment from "./rules/vue-setup-group-comment.js";
import ruleVueWatchHandler from "./rules/vue-watch-handler.js";
import ruleVueWatchOrder from "./rules/vue-watch-order.js";

import fs from "fs";

const projectPackage = JSON.parse(fs.readFileSync("./package.json", "utf8"));

const plugin = {
  meta: {
    name: projectPackage.name,
    version: projectPackage.version,
    namespace: "crisp"
  },

  configs: {},

  rules: {
    "align-comments": ruleAlignComments,
    "arrow-block-newline": ruleArrowBlockNewline,
    "assignment-parenthesis": ruleAssignmentParenthesis,
    "consecutive-line-comments": ruleConsecutiveLineComments,
    "const": ruleConst,
    "constructor-variables": ruleConstructorVariables,
    "constants-comments": ruleConstantsComments,
    "contextual-comment-ratio": ruleContextualCommentRatio,
    "contextual-comment-syntax": ruleContextualCommentSyntax,
    "enforce-optional": ruleEnforceOptional,
    "explicit-promise-return": ruleExplicitPromiseReturn,
    "header-check": ruleHeaderCheck,
    "header-comments-check": ruleHeaderCommentsCheck,
    "if-condition-style": ruleIfConditionStyle,
    "import-group-comment": ruleImportGroupComment,
    "import-group-order": ruleImportGroupOrder,
    "jsdoc-align-params": ruleJsdocAlignParams,
    "jsdoc-check-indentation": ruleJsdocCheckIndentation,
    "jsdoc-check-optional-params": ruleJsdocCheckOptionalParams,
    "jsdoc-description-multiline": ruleJsdocDescriptionMultiline,
    "jsdoc-description-only": ruleJsdocDescriptionOnly,
    "jsdoc-enforce-access": ruleJsdocEnforceAccess,
    "jsdoc-enforce-classdesc": ruleJsdocEnforceClassdesc,
    "jsdoc-no-param-return": ruleJsdocNoParamReturn,
    "jsdoc-require-description-uppercase": ruleJsdocRequireDescriptionUppercase,
    "jsdoc-description-length": ruleJsdocDescriptionLength,
    "jsdoc-typedef-align": ruleJsdocTypedefAlign,
    "jsdoc-union-spacing": ruleJsdocUnionSpacing,
    "jsdoc-promise-chain-variables": ruleJsdocPromiseChainVariables,
    "json-block-spacing": ruleJsonBlockSpacing,
    "local-function-prefix": ruleLocalFunctionPrefix,
    "logger-arguments": ruleLoggerArguments,
    "methods-naming": ruleMethodsNaming,
    "methods-ordering": ruleMethodsOrdering,
    "multiline-comment-end-backslash": ruleMultilineCommentEndBackslash,
    "newline-after-switch-case": ruleNewlineAfterSwitchCase,
    "no-async": ruleNoAsync,
    "no-camel-case": ruleNoCamelCase,
    "no-early-return": ruleNoEarlyReturn,
    "no-extra-line-within-function": ruleNoExtraLineWithinFunction,
    "no-init-before-promise-chain": ruleNoInitBeforePromiseChain,
    "no-inline-function-in-ternary": ruleNoInlineFunctionInTernary,
    "no-multiline-chained-declarations": ruleNoMultilineChainedDeclarations,
    "no-nested-promises": ruleNoNestedPromises,
    "no-var-in-blocks": ruleNoVarInBlocks,
    "object-multiline": ruleObjectMultiline,
    "no-useless-template-literals": ruleNoUselessTemplateLiterals,
    "no-short-parameters": ruleNoShortParameters,
    "no-return-only-interface": ruleNoReturnOnlyInterface,
    "no-snake-case": ruleNoSnakeCase,
    "no-underscore-prefix": ruleNoUnderscorePrefix,
    "one-space-after-operator": ruleOneSpaceAfterOperator,
    "optional-arguments-comments": ruleOptionalArgumentsComments,
    "private-methods-order": rulePrivateMethodsOrder,
    "promise-all-naming": rulePromiseAllNaming,
    "promise-chain-style": rulePromiseChainStyle,
    "regex-in-constructor": ruleRegexInConstructor,
    "ternary-operator-style": ruleTernaryOperatorStyle,
    "ternary-parenthesis": ruleTernaryParenthesis,
    "time-constant-comment": ruleTimeConstantComment,
    "two-lines-between-class-members": ruleTwoLinesBetweenClassMembers,
    "types-block-order": ruleTypesBlockOrder,
    "variable-names": ruleVariableNames,
    "vue-attribute-comma": ruleVueAttributeComma,
    "vue-attribute-linebreak": ruleVueAttributeLinebreak,
    "vue-class-attribute-last": ruleVueClassAttributeLast,
    "vue-class-shorthand-max-len": ruleVueClassShorthandMaxLen,
    "vue-computed-order": ruleVueComputedOrder,
    "vue-data-comment": ruleVueDataComment,
    "vue-define-component": ruleVueDefineComponent,
    "vue-emits-order": ruleVueEmitsOrder,
    "vue-event-listener-jsdoc": ruleVueEventListenerJsdoc,
    "vue-event-listener-section": ruleVueEventListenerSection,
    "vue-header-check": ruleVueHeaderCheck,
    "vue-html-indent": ruleVueHtmlIndent,
    "vue-html-quotes": ruleVueHtmlQuotes,
    "vue-methods-separator": ruleVueMethodsSeparator,
    "vue-name-prop": ruleVueNameProp,
    "vue-no-component-class-shorthand": ruleVueNoComponentClassShorthand,
    "vue-no-mixed-class": ruleVueNoMixedClass,
    "vue-no-mixed-class-shorthand": ruleVueNoMixedClassShorthand,
    "vue-no-multiline-object-shorthand": ruleVueNoMultilineObjectShorthand,
    "vue-no-name-option": ruleVueNoNameOption,
    "vue-no-regex-data": ruleVueNoRegexData,
    "vue-pinia-action-single-parameter": ruleVuePiniaActionSingleParameter,
    "vue-props-declaration-line-break": ruleVuePropsDeclarationLineBreak,
    "vue-props-declaration-multiline": ruleVuePropsDeclarationMultiline,
    "vue-props-declaration-order": ruleVuePropsDeclarationOrder,
    "vue-ref-case": ruleVueRefCase,
    "vue-setup-group-comment": ruleVueSetupGroupComment,
    "vue-watch-handler": ruleVueWatchHandler,
    "vue-watch-order": ruleVueWatchOrder
  }
};

// Assign configs here so we can reference `plugin`
Object.assign(plugin.configs, {
  recommended: configRecommended(plugin),
  "recommended-vue": configRecommendedVue(plugin),
  "recommended-ts": configRecommendedTS(plugin),
  "recommended-vue-ts": configRecommendedVueTS(plugin)
});

export default plugin;
