import rule from "../../rules/time-constant-comment.js";
import createRuleTester from "../rule-tester.js";

const ruleTester = createRuleTester();

ruleTester.run("time-constant-comment", rule, {
  valid: [
    "const SECOND_IN_MILLISECONDS = 1000; // 1 second",
    "const MINUTE_IN_MILLISECONDS = 60 * 1000; // 1 minute",
    "const TIMEOUT_SECONDS = 90; // 1.5 minutes",
    "const DELAY_MILLISECONDS = 5 * MINUTE_IN_MILLISECONDS; // 5 Minutes",
    "const RETRY_DELAY = 2000; // 2 seconds",
    "const POLL_INTERVAL = 1000; // 1 second",
    "const REQUEST_TIMEOUT = 5000; // 5 seconds",
    "const EXPIRE_AFTER = 3600; // 1 hour",
    "const SESSION_EXPIRES = 86400; // 1 day",
    "const LINK_EXPIRES = 604800; // 1 week",
    "const RETRY_DELAY = 500; // 500 milliseconds",
    "const TICK_MILLISECONDS = 1; // 1 millisecond",
    "const TOKEN_EXPIRES = 1209600; // 2 weeks",
    "const EXPIRE_SECONDS = 2592000; /* 30 days */",
    "const CACHE_SECONDS = 31536000; // Cache for 1year",
    "export const RETRY_MILLISECONDS = 500; // 0.5 seconds",
    // Not a time constant name
    "const SECONDARY_COLOR = 1000;",
    "const MAX_RETRIES = 3;",
    "const DELAYED_QUEUE = 1;",
    "const AFTERNOON_HOUR = 14;",
    // Length constants are not time values
    "const CARD_EXPIRE_LENGTH = 5; // MM/YY",
    "const EXPIRE_LENGTH = 5;",
    "const LENGTH_SECONDS = 5;",
    "const EXPIRE_MAXLENGTH = 5;",
    // Status constants are not time values
    "const STATUS_TIMEOUT = 408;",
    "const REQUEST_STATUS_TIMEOUT = 408;",
    "const TIMEOUT_STATUS = 408;",
    // Not an integer value
    "const TIMEOUT_SECONDS = 1.5;",
    "const RETRY_DELAY = 1000 / 3;",
    "const DELAY_MILLISECONDS = 5 * MINUTE_IN_MILLISECONDS;",
    "const EXPIRE_AFTER = \"1h\";",
    // Not a numeric value
    "const SECOND_IN_MILLISECONDS = config.second;",
    "const SECONDS_LABEL = \"seconds\";",
    // Not a top-level constant
    "function run() {\n  const TIMEOUT_SECONDS = 10;\n}",
    "let TIMEOUT_SECONDS = 10;"
  ],

  invalid: [
    {
      code: "const POLL_INTERVAL = 1000;",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const REQUEST_TIMEOUT = 5000;",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const SECOND_IN_MILLISECONDS = 1000;",
      errors: [
        {
          messageId: "missingComment",
          data: {
            name: "SECOND_IN_MILLISECONDS"
          }
        }
      ]
    },
    {
      code: "const TIMEOUT_SECONDS = 60; // Request timeout",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const TIMEOUT_SECONDS = 60; // minute",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "// 1 minute\nconst TIMEOUT_SECONDS = 60;",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const TIMEOUT_SECONDS = 60;\n// 1 minute",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const RETRY_DELAY = 2000;",
      errors: [
        {
          messageId: "missingComment",
          data: {
            name: "RETRY_DELAY"
          }
        }
      ]
    },
    {
      code: "const EXPIRE_AFTER = 60 * 60;",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const LINK_EXPIRES = 86400; // Link expiration",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "export const DELAY_MILLISECONDS = -1000;",
      errors: [
        {
          messageId: "missingComment"
        }
      ]
    },
    {
      code: "const A_SECONDS = 1, B_SECONDS = 2; // 2 seconds",
      errors: [
        {
          messageId: "missingComment",
          data: {
            name: "A_SECONDS"
          }
        }
      ]
    }
  ]
});
