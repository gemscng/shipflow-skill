#!/usr/bin/env node
import { createRequire } from "node:module";
var __create = Object.create;
var __getProtoOf = Object.getPrototypeOf;
var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __toESM = (mod, isNodeMode, target) => {
  target = mod != null ? __create(__getProtoOf(mod)) : {};
  const to = isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target;
  for (let key of __getOwnPropNames(mod))
    if (!__hasOwnProp.call(to, key))
      __defProp(to, key, {
        get: () => mod[key],
        enumerable: true
      });
  return to;
};
var __commonJS = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports);
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
      configurable: true,
      set: (newValue) => all[name] = () => newValue
    });
};
var __esm = (fn, res) => () => (fn && (res = fn(fn = 0)), res);
var __require = /* @__PURE__ */ createRequire(import.meta.url);

// ../../node_modules/commander/lib/error.js
var require_error = __commonJS((exports) => {
  class CommanderError extends Error {
    constructor(exitCode, code, message) {
      super(message);
      Error.captureStackTrace(this, this.constructor);
      this.name = this.constructor.name;
      this.code = code;
      this.exitCode = exitCode;
      this.nestedError = undefined;
    }
  }

  class InvalidArgumentError extends CommanderError {
    constructor(message) {
      super(1, "commander.invalidArgument", message);
      Error.captureStackTrace(this, this.constructor);
      this.name = this.constructor.name;
    }
  }
  exports.CommanderError = CommanderError;
  exports.InvalidArgumentError = InvalidArgumentError;
});

// ../../node_modules/commander/lib/argument.js
var require_argument = __commonJS((exports) => {
  var { InvalidArgumentError } = require_error();

  class Argument {
    constructor(name, description) {
      this.description = description || "";
      this.variadic = false;
      this.parseArg = undefined;
      this.defaultValue = undefined;
      this.defaultValueDescription = undefined;
      this.argChoices = undefined;
      switch (name[0]) {
        case "<":
          this.required = true;
          this._name = name.slice(1, -1);
          break;
        case "[":
          this.required = false;
          this._name = name.slice(1, -1);
          break;
        default:
          this.required = true;
          this._name = name;
          break;
      }
      if (this._name.length > 3 && this._name.slice(-3) === "...") {
        this.variadic = true;
        this._name = this._name.slice(0, -3);
      }
    }
    name() {
      return this._name;
    }
    _concatValue(value, previous) {
      if (previous === this.defaultValue || !Array.isArray(previous)) {
        return [value];
      }
      return previous.concat(value);
    }
    default(value, description) {
      this.defaultValue = value;
      this.defaultValueDescription = description;
      return this;
    }
    argParser(fn) {
      this.parseArg = fn;
      return this;
    }
    choices(values) {
      this.argChoices = values.slice();
      this.parseArg = (arg, previous) => {
        if (!this.argChoices.includes(arg)) {
          throw new InvalidArgumentError(`Allowed choices are ${this.argChoices.join(", ")}.`);
        }
        if (this.variadic) {
          return this._concatValue(arg, previous);
        }
        return arg;
      };
      return this;
    }
    argRequired() {
      this.required = true;
      return this;
    }
    argOptional() {
      this.required = false;
      return this;
    }
  }
  function humanReadableArgName(arg) {
    const nameOutput = arg.name() + (arg.variadic === true ? "..." : "");
    return arg.required ? "<" + nameOutput + ">" : "[" + nameOutput + "]";
  }
  exports.Argument = Argument;
  exports.humanReadableArgName = humanReadableArgName;
});

// ../../node_modules/commander/lib/help.js
var require_help = __commonJS((exports) => {
  var { humanReadableArgName } = require_argument();

  class Help {
    constructor() {
      this.helpWidth = undefined;
      this.minWidthToWrap = 40;
      this.sortSubcommands = false;
      this.sortOptions = false;
      this.showGlobalOptions = false;
    }
    prepareContext(contextOptions) {
      this.helpWidth = this.helpWidth ?? contextOptions.helpWidth ?? 80;
    }
    visibleCommands(cmd) {
      const visibleCommands = cmd.commands.filter((cmd2) => !cmd2._hidden);
      const helpCommand = cmd._getHelpCommand();
      if (helpCommand && !helpCommand._hidden) {
        visibleCommands.push(helpCommand);
      }
      if (this.sortSubcommands) {
        visibleCommands.sort((a, b) => {
          return a.name().localeCompare(b.name());
        });
      }
      return visibleCommands;
    }
    compareOptions(a, b) {
      const getSortKey = (option) => {
        return option.short ? option.short.replace(/^-/, "") : option.long.replace(/^--/, "");
      };
      return getSortKey(a).localeCompare(getSortKey(b));
    }
    visibleOptions(cmd) {
      const visibleOptions = cmd.options.filter((option) => !option.hidden);
      const helpOption = cmd._getHelpOption();
      if (helpOption && !helpOption.hidden) {
        const removeShort = helpOption.short && cmd._findOption(helpOption.short);
        const removeLong = helpOption.long && cmd._findOption(helpOption.long);
        if (!removeShort && !removeLong) {
          visibleOptions.push(helpOption);
        } else if (helpOption.long && !removeLong) {
          visibleOptions.push(cmd.createOption(helpOption.long, helpOption.description));
        } else if (helpOption.short && !removeShort) {
          visibleOptions.push(cmd.createOption(helpOption.short, helpOption.description));
        }
      }
      if (this.sortOptions) {
        visibleOptions.sort(this.compareOptions);
      }
      return visibleOptions;
    }
    visibleGlobalOptions(cmd) {
      if (!this.showGlobalOptions)
        return [];
      const globalOptions = [];
      for (let ancestorCmd = cmd.parent;ancestorCmd; ancestorCmd = ancestorCmd.parent) {
        const visibleOptions = ancestorCmd.options.filter((option) => !option.hidden);
        globalOptions.push(...visibleOptions);
      }
      if (this.sortOptions) {
        globalOptions.sort(this.compareOptions);
      }
      return globalOptions;
    }
    visibleArguments(cmd) {
      if (cmd._argsDescription) {
        cmd.registeredArguments.forEach((argument) => {
          argument.description = argument.description || cmd._argsDescription[argument.name()] || "";
        });
      }
      if (cmd.registeredArguments.find((argument) => argument.description)) {
        return cmd.registeredArguments;
      }
      return [];
    }
    subcommandTerm(cmd) {
      const args = cmd.registeredArguments.map((arg) => humanReadableArgName(arg)).join(" ");
      return cmd._name + (cmd._aliases[0] ? "|" + cmd._aliases[0] : "") + (cmd.options.length ? " [options]" : "") + (args ? " " + args : "");
    }
    optionTerm(option) {
      return option.flags;
    }
    argumentTerm(argument) {
      return argument.name();
    }
    longestSubcommandTermLength(cmd, helper) {
      return helper.visibleCommands(cmd).reduce((max, command) => {
        return Math.max(max, this.displayWidth(helper.styleSubcommandTerm(helper.subcommandTerm(command))));
      }, 0);
    }
    longestOptionTermLength(cmd, helper) {
      return helper.visibleOptions(cmd).reduce((max, option) => {
        return Math.max(max, this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option))));
      }, 0);
    }
    longestGlobalOptionTermLength(cmd, helper) {
      return helper.visibleGlobalOptions(cmd).reduce((max, option) => {
        return Math.max(max, this.displayWidth(helper.styleOptionTerm(helper.optionTerm(option))));
      }, 0);
    }
    longestArgumentTermLength(cmd, helper) {
      return helper.visibleArguments(cmd).reduce((max, argument) => {
        return Math.max(max, this.displayWidth(helper.styleArgumentTerm(helper.argumentTerm(argument))));
      }, 0);
    }
    commandUsage(cmd) {
      let cmdName = cmd._name;
      if (cmd._aliases[0]) {
        cmdName = cmdName + "|" + cmd._aliases[0];
      }
      let ancestorCmdNames = "";
      for (let ancestorCmd = cmd.parent;ancestorCmd; ancestorCmd = ancestorCmd.parent) {
        ancestorCmdNames = ancestorCmd.name() + " " + ancestorCmdNames;
      }
      return ancestorCmdNames + cmdName + " " + cmd.usage();
    }
    commandDescription(cmd) {
      return cmd.description();
    }
    subcommandDescription(cmd) {
      return cmd.summary() || cmd.description();
    }
    optionDescription(option) {
      const extraInfo = [];
      if (option.argChoices) {
        extraInfo.push(`choices: ${option.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
      }
      if (option.defaultValue !== undefined) {
        const showDefault = option.required || option.optional || option.isBoolean() && typeof option.defaultValue === "boolean";
        if (showDefault) {
          extraInfo.push(`default: ${option.defaultValueDescription || JSON.stringify(option.defaultValue)}`);
        }
      }
      if (option.presetArg !== undefined && option.optional) {
        extraInfo.push(`preset: ${JSON.stringify(option.presetArg)}`);
      }
      if (option.envVar !== undefined) {
        extraInfo.push(`env: ${option.envVar}`);
      }
      if (extraInfo.length > 0) {
        return `${option.description} (${extraInfo.join(", ")})`;
      }
      return option.description;
    }
    argumentDescription(argument) {
      const extraInfo = [];
      if (argument.argChoices) {
        extraInfo.push(`choices: ${argument.argChoices.map((choice) => JSON.stringify(choice)).join(", ")}`);
      }
      if (argument.defaultValue !== undefined) {
        extraInfo.push(`default: ${argument.defaultValueDescription || JSON.stringify(argument.defaultValue)}`);
      }
      if (extraInfo.length > 0) {
        const extraDescription = `(${extraInfo.join(", ")})`;
        if (argument.description) {
          return `${argument.description} ${extraDescription}`;
        }
        return extraDescription;
      }
      return argument.description;
    }
    formatHelp(cmd, helper) {
      const termWidth = helper.padWidth(cmd, helper);
      const helpWidth = helper.helpWidth ?? 80;
      function callFormatItem(term, description) {
        return helper.formatItem(term, termWidth, description, helper);
      }
      let output = [
        `${helper.styleTitle("Usage:")} ${helper.styleUsage(helper.commandUsage(cmd))}`,
        ""
      ];
      const commandDescription = helper.commandDescription(cmd);
      if (commandDescription.length > 0) {
        output = output.concat([
          helper.boxWrap(helper.styleCommandDescription(commandDescription), helpWidth),
          ""
        ]);
      }
      const argumentList = helper.visibleArguments(cmd).map((argument) => {
        return callFormatItem(helper.styleArgumentTerm(helper.argumentTerm(argument)), helper.styleArgumentDescription(helper.argumentDescription(argument)));
      });
      if (argumentList.length > 0) {
        output = output.concat([
          helper.styleTitle("Arguments:"),
          ...argumentList,
          ""
        ]);
      }
      const optionList = helper.visibleOptions(cmd).map((option) => {
        return callFormatItem(helper.styleOptionTerm(helper.optionTerm(option)), helper.styleOptionDescription(helper.optionDescription(option)));
      });
      if (optionList.length > 0) {
        output = output.concat([
          helper.styleTitle("Options:"),
          ...optionList,
          ""
        ]);
      }
      if (helper.showGlobalOptions) {
        const globalOptionList = helper.visibleGlobalOptions(cmd).map((option) => {
          return callFormatItem(helper.styleOptionTerm(helper.optionTerm(option)), helper.styleOptionDescription(helper.optionDescription(option)));
        });
        if (globalOptionList.length > 0) {
          output = output.concat([
            helper.styleTitle("Global Options:"),
            ...globalOptionList,
            ""
          ]);
        }
      }
      const commandList = helper.visibleCommands(cmd).map((cmd2) => {
        return callFormatItem(helper.styleSubcommandTerm(helper.subcommandTerm(cmd2)), helper.styleSubcommandDescription(helper.subcommandDescription(cmd2)));
      });
      if (commandList.length > 0) {
        output = output.concat([
          helper.styleTitle("Commands:"),
          ...commandList,
          ""
        ]);
      }
      return output.join(`
`);
    }
    displayWidth(str) {
      return stripColor(str).length;
    }
    styleTitle(str) {
      return str;
    }
    styleUsage(str) {
      return str.split(" ").map((word) => {
        if (word === "[options]")
          return this.styleOptionText(word);
        if (word === "[command]")
          return this.styleSubcommandText(word);
        if (word[0] === "[" || word[0] === "<")
          return this.styleArgumentText(word);
        return this.styleCommandText(word);
      }).join(" ");
    }
    styleCommandDescription(str) {
      return this.styleDescriptionText(str);
    }
    styleOptionDescription(str) {
      return this.styleDescriptionText(str);
    }
    styleSubcommandDescription(str) {
      return this.styleDescriptionText(str);
    }
    styleArgumentDescription(str) {
      return this.styleDescriptionText(str);
    }
    styleDescriptionText(str) {
      return str;
    }
    styleOptionTerm(str) {
      return this.styleOptionText(str);
    }
    styleSubcommandTerm(str) {
      return str.split(" ").map((word) => {
        if (word === "[options]")
          return this.styleOptionText(word);
        if (word[0] === "[" || word[0] === "<")
          return this.styleArgumentText(word);
        return this.styleSubcommandText(word);
      }).join(" ");
    }
    styleArgumentTerm(str) {
      return this.styleArgumentText(str);
    }
    styleOptionText(str) {
      return str;
    }
    styleArgumentText(str) {
      return str;
    }
    styleSubcommandText(str) {
      return str;
    }
    styleCommandText(str) {
      return str;
    }
    padWidth(cmd, helper) {
      return Math.max(helper.longestOptionTermLength(cmd, helper), helper.longestGlobalOptionTermLength(cmd, helper), helper.longestSubcommandTermLength(cmd, helper), helper.longestArgumentTermLength(cmd, helper));
    }
    preformatted(str) {
      return /\n[^\S\r\n]/.test(str);
    }
    formatItem(term, termWidth, description, helper) {
      const itemIndent = 2;
      const itemIndentStr = " ".repeat(itemIndent);
      if (!description)
        return itemIndentStr + term;
      const paddedTerm = term.padEnd(termWidth + term.length - helper.displayWidth(term));
      const spacerWidth = 2;
      const helpWidth = this.helpWidth ?? 80;
      const remainingWidth = helpWidth - termWidth - spacerWidth - itemIndent;
      let formattedDescription;
      if (remainingWidth < this.minWidthToWrap || helper.preformatted(description)) {
        formattedDescription = description;
      } else {
        const wrappedDescription = helper.boxWrap(description, remainingWidth);
        formattedDescription = wrappedDescription.replace(/\n/g, `
` + " ".repeat(termWidth + spacerWidth));
      }
      return itemIndentStr + paddedTerm + " ".repeat(spacerWidth) + formattedDescription.replace(/\n/g, `
${itemIndentStr}`);
    }
    boxWrap(str, width) {
      if (width < this.minWidthToWrap)
        return str;
      const rawLines = str.split(/\r\n|\n/);
      const chunkPattern = /[\s]*[^\s]+/g;
      const wrappedLines = [];
      rawLines.forEach((line) => {
        const chunks = line.match(chunkPattern);
        if (chunks === null) {
          wrappedLines.push("");
          return;
        }
        let sumChunks = [chunks.shift()];
        let sumWidth = this.displayWidth(sumChunks[0]);
        chunks.forEach((chunk) => {
          const visibleWidth = this.displayWidth(chunk);
          if (sumWidth + visibleWidth <= width) {
            sumChunks.push(chunk);
            sumWidth += visibleWidth;
            return;
          }
          wrappedLines.push(sumChunks.join(""));
          const nextChunk = chunk.trimStart();
          sumChunks = [nextChunk];
          sumWidth = this.displayWidth(nextChunk);
        });
        wrappedLines.push(sumChunks.join(""));
      });
      return wrappedLines.join(`
`);
    }
  }
  function stripColor(str) {
    const sgrPattern = /\x1b\[\d*(;\d*)*m/g;
    return str.replace(sgrPattern, "");
  }
  exports.Help = Help;
  exports.stripColor = stripColor;
});

// ../../node_modules/commander/lib/option.js
var require_option = __commonJS((exports) => {
  var { InvalidArgumentError } = require_error();

  class Option {
    constructor(flags, description) {
      this.flags = flags;
      this.description = description || "";
      this.required = flags.includes("<");
      this.optional = flags.includes("[");
      this.variadic = /\w\.\.\.[>\]]$/.test(flags);
      this.mandatory = false;
      const optionFlags = splitOptionFlags(flags);
      this.short = optionFlags.shortFlag;
      this.long = optionFlags.longFlag;
      this.negate = false;
      if (this.long) {
        this.negate = this.long.startsWith("--no-");
      }
      this.defaultValue = undefined;
      this.defaultValueDescription = undefined;
      this.presetArg = undefined;
      this.envVar = undefined;
      this.parseArg = undefined;
      this.hidden = false;
      this.argChoices = undefined;
      this.conflictsWith = [];
      this.implied = undefined;
    }
    default(value, description) {
      this.defaultValue = value;
      this.defaultValueDescription = description;
      return this;
    }
    preset(arg) {
      this.presetArg = arg;
      return this;
    }
    conflicts(names) {
      this.conflictsWith = this.conflictsWith.concat(names);
      return this;
    }
    implies(impliedOptionValues) {
      let newImplied = impliedOptionValues;
      if (typeof impliedOptionValues === "string") {
        newImplied = { [impliedOptionValues]: true };
      }
      this.implied = Object.assign(this.implied || {}, newImplied);
      return this;
    }
    env(name) {
      this.envVar = name;
      return this;
    }
    argParser(fn) {
      this.parseArg = fn;
      return this;
    }
    makeOptionMandatory(mandatory = true) {
      this.mandatory = !!mandatory;
      return this;
    }
    hideHelp(hide = true) {
      this.hidden = !!hide;
      return this;
    }
    _concatValue(value, previous) {
      if (previous === this.defaultValue || !Array.isArray(previous)) {
        return [value];
      }
      return previous.concat(value);
    }
    choices(values) {
      this.argChoices = values.slice();
      this.parseArg = (arg, previous) => {
        if (!this.argChoices.includes(arg)) {
          throw new InvalidArgumentError(`Allowed choices are ${this.argChoices.join(", ")}.`);
        }
        if (this.variadic) {
          return this._concatValue(arg, previous);
        }
        return arg;
      };
      return this;
    }
    name() {
      if (this.long) {
        return this.long.replace(/^--/, "");
      }
      return this.short.replace(/^-/, "");
    }
    attributeName() {
      if (this.negate) {
        return camelcase(this.name().replace(/^no-/, ""));
      }
      return camelcase(this.name());
    }
    is(arg) {
      return this.short === arg || this.long === arg;
    }
    isBoolean() {
      return !this.required && !this.optional && !this.negate;
    }
  }

  class DualOptions {
    constructor(options) {
      this.positiveOptions = new Map;
      this.negativeOptions = new Map;
      this.dualOptions = new Set;
      options.forEach((option) => {
        if (option.negate) {
          this.negativeOptions.set(option.attributeName(), option);
        } else {
          this.positiveOptions.set(option.attributeName(), option);
        }
      });
      this.negativeOptions.forEach((value, key) => {
        if (this.positiveOptions.has(key)) {
          this.dualOptions.add(key);
        }
      });
    }
    valueFromOption(value, option) {
      const optionKey = option.attributeName();
      if (!this.dualOptions.has(optionKey))
        return true;
      const preset = this.negativeOptions.get(optionKey).presetArg;
      const negativeValue = preset !== undefined ? preset : false;
      return option.negate === (negativeValue === value);
    }
  }
  function camelcase(str) {
    return str.split("-").reduce((str2, word) => {
      return str2 + word[0].toUpperCase() + word.slice(1);
    });
  }
  function splitOptionFlags(flags) {
    let shortFlag;
    let longFlag;
    const shortFlagExp = /^-[^-]$/;
    const longFlagExp = /^--[^-]/;
    const flagParts = flags.split(/[ |,]+/).concat("guard");
    if (shortFlagExp.test(flagParts[0]))
      shortFlag = flagParts.shift();
    if (longFlagExp.test(flagParts[0]))
      longFlag = flagParts.shift();
    if (!shortFlag && shortFlagExp.test(flagParts[0]))
      shortFlag = flagParts.shift();
    if (!shortFlag && longFlagExp.test(flagParts[0])) {
      shortFlag = longFlag;
      longFlag = flagParts.shift();
    }
    if (flagParts[0].startsWith("-")) {
      const unsupportedFlag = flagParts[0];
      const baseError = `option creation failed due to '${unsupportedFlag}' in option flags '${flags}'`;
      if (/^-[^-][^-]/.test(unsupportedFlag))
        throw new Error(`${baseError}
- a short flag is a single dash and a single character
  - either use a single dash and a single character (for a short flag)
  - or use a double dash for a long option (and can have two, like '--ws, --workspace')`);
      if (shortFlagExp.test(unsupportedFlag))
        throw new Error(`${baseError}
- too many short flags`);
      if (longFlagExp.test(unsupportedFlag))
        throw new Error(`${baseError}
- too many long flags`);
      throw new Error(`${baseError}
- unrecognised flag format`);
    }
    if (shortFlag === undefined && longFlag === undefined)
      throw new Error(`option creation failed due to no flags found in '${flags}'.`);
    return { shortFlag, longFlag };
  }
  exports.Option = Option;
  exports.DualOptions = DualOptions;
});

// ../../node_modules/commander/lib/suggestSimilar.js
var require_suggestSimilar = __commonJS((exports) => {
  var maxDistance = 3;
  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > maxDistance)
      return Math.max(a.length, b.length);
    const d = [];
    for (let i = 0;i <= a.length; i++) {
      d[i] = [i];
    }
    for (let j = 0;j <= b.length; j++) {
      d[0][j] = j;
    }
    for (let j = 1;j <= b.length; j++) {
      for (let i = 1;i <= a.length; i++) {
        let cost = 1;
        if (a[i - 1] === b[j - 1]) {
          cost = 0;
        } else {
          cost = 1;
        }
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length][b.length];
  }
  function suggestSimilar(word, candidates) {
    if (!candidates || candidates.length === 0)
      return "";
    candidates = Array.from(new Set(candidates));
    const searchingOptions = word.startsWith("--");
    if (searchingOptions) {
      word = word.slice(2);
      candidates = candidates.map((candidate) => candidate.slice(2));
    }
    let similar = [];
    let bestDistance = maxDistance;
    const minSimilarity = 0.4;
    candidates.forEach((candidate) => {
      if (candidate.length <= 1)
        return;
      const distance = editDistance(word, candidate);
      const length = Math.max(word.length, candidate.length);
      const similarity = (length - distance) / length;
      if (similarity > minSimilarity) {
        if (distance < bestDistance) {
          bestDistance = distance;
          similar = [candidate];
        } else if (distance === bestDistance) {
          similar.push(candidate);
        }
      }
    });
    similar.sort((a, b) => a.localeCompare(b));
    if (searchingOptions) {
      similar = similar.map((candidate) => `--${candidate}`);
    }
    if (similar.length > 1) {
      return `
(Did you mean one of ${similar.join(", ")}?)`;
    }
    if (similar.length === 1) {
      return `
(Did you mean ${similar[0]}?)`;
    }
    return "";
  }
  exports.suggestSimilar = suggestSimilar;
});

// ../../node_modules/commander/lib/command.js
var require_command = __commonJS((exports) => {
  var EventEmitter = __require("node:events").EventEmitter;
  var childProcess = __require("node:child_process");
  var path = __require("node:path");
  var fs = __require("node:fs");
  var process2 = __require("node:process");
  var { Argument, humanReadableArgName } = require_argument();
  var { CommanderError } = require_error();
  var { Help, stripColor } = require_help();
  var { Option, DualOptions } = require_option();
  var { suggestSimilar } = require_suggestSimilar();

  class Command extends EventEmitter {
    constructor(name) {
      super();
      this.commands = [];
      this.options = [];
      this.parent = null;
      this._allowUnknownOption = false;
      this._allowExcessArguments = false;
      this.registeredArguments = [];
      this._args = this.registeredArguments;
      this.args = [];
      this.rawArgs = [];
      this.processedArgs = [];
      this._scriptPath = null;
      this._name = name || "";
      this._optionValues = {};
      this._optionValueSources = {};
      this._storeOptionsAsProperties = false;
      this._actionHandler = null;
      this._executableHandler = false;
      this._executableFile = null;
      this._executableDir = null;
      this._defaultCommandName = null;
      this._exitCallback = null;
      this._aliases = [];
      this._combineFlagAndOptionalValue = true;
      this._description = "";
      this._summary = "";
      this._argsDescription = undefined;
      this._enablePositionalOptions = false;
      this._passThroughOptions = false;
      this._lifeCycleHooks = {};
      this._showHelpAfterError = false;
      this._showSuggestionAfterError = true;
      this._savedState = null;
      this._outputConfiguration = {
        writeOut: (str) => process2.stdout.write(str),
        writeErr: (str) => process2.stderr.write(str),
        outputError: (str, write) => write(str),
        getOutHelpWidth: () => process2.stdout.isTTY ? process2.stdout.columns : undefined,
        getErrHelpWidth: () => process2.stderr.isTTY ? process2.stderr.columns : undefined,
        getOutHasColors: () => useColor() ?? (process2.stdout.isTTY && process2.stdout.hasColors?.()),
        getErrHasColors: () => useColor() ?? (process2.stderr.isTTY && process2.stderr.hasColors?.()),
        stripColor: (str) => stripColor(str)
      };
      this._hidden = false;
      this._helpOption = undefined;
      this._addImplicitHelpCommand = undefined;
      this._helpCommand = undefined;
      this._helpConfiguration = {};
    }
    copyInheritedSettings(sourceCommand) {
      this._outputConfiguration = sourceCommand._outputConfiguration;
      this._helpOption = sourceCommand._helpOption;
      this._helpCommand = sourceCommand._helpCommand;
      this._helpConfiguration = sourceCommand._helpConfiguration;
      this._exitCallback = sourceCommand._exitCallback;
      this._storeOptionsAsProperties = sourceCommand._storeOptionsAsProperties;
      this._combineFlagAndOptionalValue = sourceCommand._combineFlagAndOptionalValue;
      this._allowExcessArguments = sourceCommand._allowExcessArguments;
      this._enablePositionalOptions = sourceCommand._enablePositionalOptions;
      this._showHelpAfterError = sourceCommand._showHelpAfterError;
      this._showSuggestionAfterError = sourceCommand._showSuggestionAfterError;
      return this;
    }
    _getCommandAndAncestors() {
      const result = [];
      for (let command = this;command; command = command.parent) {
        result.push(command);
      }
      return result;
    }
    command(nameAndArgs, actionOptsOrExecDesc, execOpts) {
      let desc = actionOptsOrExecDesc;
      let opts = execOpts;
      if (typeof desc === "object" && desc !== null) {
        opts = desc;
        desc = null;
      }
      opts = opts || {};
      const [, name, args] = nameAndArgs.match(/([^ ]+) *(.*)/);
      const cmd = this.createCommand(name);
      if (desc) {
        cmd.description(desc);
        cmd._executableHandler = true;
      }
      if (opts.isDefault)
        this._defaultCommandName = cmd._name;
      cmd._hidden = !!(opts.noHelp || opts.hidden);
      cmd._executableFile = opts.executableFile || null;
      if (args)
        cmd.arguments(args);
      this._registerCommand(cmd);
      cmd.parent = this;
      cmd.copyInheritedSettings(this);
      if (desc)
        return this;
      return cmd;
    }
    createCommand(name) {
      return new Command(name);
    }
    createHelp() {
      return Object.assign(new Help, this.configureHelp());
    }
    configureHelp(configuration) {
      if (configuration === undefined)
        return this._helpConfiguration;
      this._helpConfiguration = configuration;
      return this;
    }
    configureOutput(configuration) {
      if (configuration === undefined)
        return this._outputConfiguration;
      Object.assign(this._outputConfiguration, configuration);
      return this;
    }
    showHelpAfterError(displayHelp = true) {
      if (typeof displayHelp !== "string")
        displayHelp = !!displayHelp;
      this._showHelpAfterError = displayHelp;
      return this;
    }
    showSuggestionAfterError(displaySuggestion = true) {
      this._showSuggestionAfterError = !!displaySuggestion;
      return this;
    }
    addCommand(cmd, opts) {
      if (!cmd._name) {
        throw new Error(`Command passed to .addCommand() must have a name
- specify the name in Command constructor or using .name()`);
      }
      opts = opts || {};
      if (opts.isDefault)
        this._defaultCommandName = cmd._name;
      if (opts.noHelp || opts.hidden)
        cmd._hidden = true;
      this._registerCommand(cmd);
      cmd.parent = this;
      cmd._checkForBrokenPassThrough();
      return this;
    }
    createArgument(name, description) {
      return new Argument(name, description);
    }
    argument(name, description, fn, defaultValue) {
      const argument = this.createArgument(name, description);
      if (typeof fn === "function") {
        argument.default(defaultValue).argParser(fn);
      } else {
        argument.default(fn);
      }
      this.addArgument(argument);
      return this;
    }
    arguments(names) {
      names.trim().split(/ +/).forEach((detail) => {
        this.argument(detail);
      });
      return this;
    }
    addArgument(argument) {
      const previousArgument = this.registeredArguments.slice(-1)[0];
      if (previousArgument && previousArgument.variadic) {
        throw new Error(`only the last argument can be variadic '${previousArgument.name()}'`);
      }
      if (argument.required && argument.defaultValue !== undefined && argument.parseArg === undefined) {
        throw new Error(`a default value for a required argument is never used: '${argument.name()}'`);
      }
      this.registeredArguments.push(argument);
      return this;
    }
    helpCommand(enableOrNameAndArgs, description) {
      if (typeof enableOrNameAndArgs === "boolean") {
        this._addImplicitHelpCommand = enableOrNameAndArgs;
        return this;
      }
      enableOrNameAndArgs = enableOrNameAndArgs ?? "help [command]";
      const [, helpName, helpArgs] = enableOrNameAndArgs.match(/([^ ]+) *(.*)/);
      const helpDescription = description ?? "display help for command";
      const helpCommand = this.createCommand(helpName);
      helpCommand.helpOption(false);
      if (helpArgs)
        helpCommand.arguments(helpArgs);
      if (helpDescription)
        helpCommand.description(helpDescription);
      this._addImplicitHelpCommand = true;
      this._helpCommand = helpCommand;
      return this;
    }
    addHelpCommand(helpCommand, deprecatedDescription) {
      if (typeof helpCommand !== "object") {
        this.helpCommand(helpCommand, deprecatedDescription);
        return this;
      }
      this._addImplicitHelpCommand = true;
      this._helpCommand = helpCommand;
      return this;
    }
    _getHelpCommand() {
      const hasImplicitHelpCommand = this._addImplicitHelpCommand ?? (this.commands.length && !this._actionHandler && !this._findCommand("help"));
      if (hasImplicitHelpCommand) {
        if (this._helpCommand === undefined) {
          this.helpCommand(undefined, undefined);
        }
        return this._helpCommand;
      }
      return null;
    }
    hook(event, listener) {
      const allowedValues = ["preSubcommand", "preAction", "postAction"];
      if (!allowedValues.includes(event)) {
        throw new Error(`Unexpected value for event passed to hook : '${event}'.
Expecting one of '${allowedValues.join("', '")}'`);
      }
      if (this._lifeCycleHooks[event]) {
        this._lifeCycleHooks[event].push(listener);
      } else {
        this._lifeCycleHooks[event] = [listener];
      }
      return this;
    }
    exitOverride(fn) {
      if (fn) {
        this._exitCallback = fn;
      } else {
        this._exitCallback = (err) => {
          if (err.code !== "commander.executeSubCommandAsync") {
            throw err;
          } else {}
        };
      }
      return this;
    }
    _exit(exitCode, code, message) {
      if (this._exitCallback) {
        this._exitCallback(new CommanderError(exitCode, code, message));
      }
      process2.exit(exitCode);
    }
    action(fn) {
      const listener = (args) => {
        const expectedArgsCount = this.registeredArguments.length;
        const actionArgs = args.slice(0, expectedArgsCount);
        if (this._storeOptionsAsProperties) {
          actionArgs[expectedArgsCount] = this;
        } else {
          actionArgs[expectedArgsCount] = this.opts();
        }
        actionArgs.push(this);
        return fn.apply(this, actionArgs);
      };
      this._actionHandler = listener;
      return this;
    }
    createOption(flags, description) {
      return new Option(flags, description);
    }
    _callParseArg(target, value, previous, invalidArgumentMessage) {
      try {
        return target.parseArg(value, previous);
      } catch (err) {
        if (err.code === "commander.invalidArgument") {
          const message = `${invalidArgumentMessage} ${err.message}`;
          this.error(message, { exitCode: err.exitCode, code: err.code });
        }
        throw err;
      }
    }
    _registerOption(option) {
      const matchingOption = option.short && this._findOption(option.short) || option.long && this._findOption(option.long);
      if (matchingOption) {
        const matchingFlag = option.long && this._findOption(option.long) ? option.long : option.short;
        throw new Error(`Cannot add option '${option.flags}'${this._name && ` to command '${this._name}'`} due to conflicting flag '${matchingFlag}'
-  already used by option '${matchingOption.flags}'`);
      }
      this.options.push(option);
    }
    _registerCommand(command) {
      const knownBy = (cmd) => {
        return [cmd.name()].concat(cmd.aliases());
      };
      const alreadyUsed = knownBy(command).find((name) => this._findCommand(name));
      if (alreadyUsed) {
        const existingCmd = knownBy(this._findCommand(alreadyUsed)).join("|");
        const newCmd = knownBy(command).join("|");
        throw new Error(`cannot add command '${newCmd}' as already have command '${existingCmd}'`);
      }
      this.commands.push(command);
    }
    addOption(option) {
      this._registerOption(option);
      const oname = option.name();
      const name = option.attributeName();
      if (option.negate) {
        const positiveLongFlag = option.long.replace(/^--no-/, "--");
        if (!this._findOption(positiveLongFlag)) {
          this.setOptionValueWithSource(name, option.defaultValue === undefined ? true : option.defaultValue, "default");
        }
      } else if (option.defaultValue !== undefined) {
        this.setOptionValueWithSource(name, option.defaultValue, "default");
      }
      const handleOptionValue = (val, invalidValueMessage, valueSource) => {
        if (val == null && option.presetArg !== undefined) {
          val = option.presetArg;
        }
        const oldValue = this.getOptionValue(name);
        if (val !== null && option.parseArg) {
          val = this._callParseArg(option, val, oldValue, invalidValueMessage);
        } else if (val !== null && option.variadic) {
          val = option._concatValue(val, oldValue);
        }
        if (val == null) {
          if (option.negate) {
            val = false;
          } else if (option.isBoolean() || option.optional) {
            val = true;
          } else {
            val = "";
          }
        }
        this.setOptionValueWithSource(name, val, valueSource);
      };
      this.on("option:" + oname, (val) => {
        const invalidValueMessage = `error: option '${option.flags}' argument '${val}' is invalid.`;
        handleOptionValue(val, invalidValueMessage, "cli");
      });
      if (option.envVar) {
        this.on("optionEnv:" + oname, (val) => {
          const invalidValueMessage = `error: option '${option.flags}' value '${val}' from env '${option.envVar}' is invalid.`;
          handleOptionValue(val, invalidValueMessage, "env");
        });
      }
      return this;
    }
    _optionEx(config, flags, description, fn, defaultValue) {
      if (typeof flags === "object" && flags instanceof Option) {
        throw new Error("To add an Option object use addOption() instead of option() or requiredOption()");
      }
      const option = this.createOption(flags, description);
      option.makeOptionMandatory(!!config.mandatory);
      if (typeof fn === "function") {
        option.default(defaultValue).argParser(fn);
      } else if (fn instanceof RegExp) {
        const regex = fn;
        fn = (val, def) => {
          const m = regex.exec(val);
          return m ? m[0] : def;
        };
        option.default(defaultValue).argParser(fn);
      } else {
        option.default(fn);
      }
      return this.addOption(option);
    }
    option(flags, description, parseArg, defaultValue) {
      return this._optionEx({}, flags, description, parseArg, defaultValue);
    }
    requiredOption(flags, description, parseArg, defaultValue) {
      return this._optionEx({ mandatory: true }, flags, description, parseArg, defaultValue);
    }
    combineFlagAndOptionalValue(combine = true) {
      this._combineFlagAndOptionalValue = !!combine;
      return this;
    }
    allowUnknownOption(allowUnknown = true) {
      this._allowUnknownOption = !!allowUnknown;
      return this;
    }
    allowExcessArguments(allowExcess = true) {
      this._allowExcessArguments = !!allowExcess;
      return this;
    }
    enablePositionalOptions(positional = true) {
      this._enablePositionalOptions = !!positional;
      return this;
    }
    passThroughOptions(passThrough = true) {
      this._passThroughOptions = !!passThrough;
      this._checkForBrokenPassThrough();
      return this;
    }
    _checkForBrokenPassThrough() {
      if (this.parent && this._passThroughOptions && !this.parent._enablePositionalOptions) {
        throw new Error(`passThroughOptions cannot be used for '${this._name}' without turning on enablePositionalOptions for parent command(s)`);
      }
    }
    storeOptionsAsProperties(storeAsProperties = true) {
      if (this.options.length) {
        throw new Error("call .storeOptionsAsProperties() before adding options");
      }
      if (Object.keys(this._optionValues).length) {
        throw new Error("call .storeOptionsAsProperties() before setting option values");
      }
      this._storeOptionsAsProperties = !!storeAsProperties;
      return this;
    }
    getOptionValue(key) {
      if (this._storeOptionsAsProperties) {
        return this[key];
      }
      return this._optionValues[key];
    }
    setOptionValue(key, value) {
      return this.setOptionValueWithSource(key, value, undefined);
    }
    setOptionValueWithSource(key, value, source) {
      if (this._storeOptionsAsProperties) {
        this[key] = value;
      } else {
        this._optionValues[key] = value;
      }
      this._optionValueSources[key] = source;
      return this;
    }
    getOptionValueSource(key) {
      return this._optionValueSources[key];
    }
    getOptionValueSourceWithGlobals(key) {
      let source;
      this._getCommandAndAncestors().forEach((cmd) => {
        if (cmd.getOptionValueSource(key) !== undefined) {
          source = cmd.getOptionValueSource(key);
        }
      });
      return source;
    }
    _prepareUserArgs(argv, parseOptions) {
      if (argv !== undefined && !Array.isArray(argv)) {
        throw new Error("first parameter to parse must be array or undefined");
      }
      parseOptions = parseOptions || {};
      if (argv === undefined && parseOptions.from === undefined) {
        if (process2.versions?.electron) {
          parseOptions.from = "electron";
        }
        const execArgv = process2.execArgv ?? [];
        if (execArgv.includes("-e") || execArgv.includes("--eval") || execArgv.includes("-p") || execArgv.includes("--print")) {
          parseOptions.from = "eval";
        }
      }
      if (argv === undefined) {
        argv = process2.argv;
      }
      this.rawArgs = argv.slice();
      let userArgs;
      switch (parseOptions.from) {
        case undefined:
        case "node":
          this._scriptPath = argv[1];
          userArgs = argv.slice(2);
          break;
        case "electron":
          if (process2.defaultApp) {
            this._scriptPath = argv[1];
            userArgs = argv.slice(2);
          } else {
            userArgs = argv.slice(1);
          }
          break;
        case "user":
          userArgs = argv.slice(0);
          break;
        case "eval":
          userArgs = argv.slice(1);
          break;
        default:
          throw new Error(`unexpected parse option { from: '${parseOptions.from}' }`);
      }
      if (!this._name && this._scriptPath)
        this.nameFromFilename(this._scriptPath);
      this._name = this._name || "program";
      return userArgs;
    }
    parse(argv, parseOptions) {
      this._prepareForParse();
      const userArgs = this._prepareUserArgs(argv, parseOptions);
      this._parseCommand([], userArgs);
      return this;
    }
    async parseAsync(argv, parseOptions) {
      this._prepareForParse();
      const userArgs = this._prepareUserArgs(argv, parseOptions);
      await this._parseCommand([], userArgs);
      return this;
    }
    _prepareForParse() {
      if (this._savedState === null) {
        this.saveStateBeforeParse();
      } else {
        this.restoreStateBeforeParse();
      }
    }
    saveStateBeforeParse() {
      this._savedState = {
        _name: this._name,
        _optionValues: { ...this._optionValues },
        _optionValueSources: { ...this._optionValueSources }
      };
    }
    restoreStateBeforeParse() {
      if (this._storeOptionsAsProperties)
        throw new Error(`Can not call parse again when storeOptionsAsProperties is true.
- either make a new Command for each call to parse, or stop storing options as properties`);
      this._name = this._savedState._name;
      this._scriptPath = null;
      this.rawArgs = [];
      this._optionValues = { ...this._savedState._optionValues };
      this._optionValueSources = { ...this._savedState._optionValueSources };
      this.args = [];
      this.processedArgs = [];
    }
    _checkForMissingExecutable(executableFile, executableDir, subcommandName) {
      if (fs.existsSync(executableFile))
        return;
      const executableDirMessage = executableDir ? `searched for local subcommand relative to directory '${executableDir}'` : "no directory for search for local subcommand, use .executableDir() to supply a custom directory";
      const executableMissing = `'${executableFile}' does not exist
 - if '${subcommandName}' is not meant to be an executable command, remove description parameter from '.command()' and use '.description()' instead
 - if the default executable name is not suitable, use the executableFile option to supply a custom name or path
 - ${executableDirMessage}`;
      throw new Error(executableMissing);
    }
    _executeSubCommand(subcommand, args) {
      args = args.slice();
      let launchWithNode = false;
      const sourceExt = [".js", ".ts", ".tsx", ".mjs", ".cjs"];
      function findFile(baseDir, baseName) {
        const localBin = path.resolve(baseDir, baseName);
        if (fs.existsSync(localBin))
          return localBin;
        if (sourceExt.includes(path.extname(baseName)))
          return;
        const foundExt = sourceExt.find((ext) => fs.existsSync(`${localBin}${ext}`));
        if (foundExt)
          return `${localBin}${foundExt}`;
        return;
      }
      this._checkForMissingMandatoryOptions();
      this._checkForConflictingOptions();
      let executableFile = subcommand._executableFile || `${this._name}-${subcommand._name}`;
      let executableDir = this._executableDir || "";
      if (this._scriptPath) {
        let resolvedScriptPath;
        try {
          resolvedScriptPath = fs.realpathSync(this._scriptPath);
        } catch {
          resolvedScriptPath = this._scriptPath;
        }
        executableDir = path.resolve(path.dirname(resolvedScriptPath), executableDir);
      }
      if (executableDir) {
        let localFile = findFile(executableDir, executableFile);
        if (!localFile && !subcommand._executableFile && this._scriptPath) {
          const legacyName = path.basename(this._scriptPath, path.extname(this._scriptPath));
          if (legacyName !== this._name) {
            localFile = findFile(executableDir, `${legacyName}-${subcommand._name}`);
          }
        }
        executableFile = localFile || executableFile;
      }
      launchWithNode = sourceExt.includes(path.extname(executableFile));
      let proc;
      if (process2.platform !== "win32") {
        if (launchWithNode) {
          args.unshift(executableFile);
          args = incrementNodeInspectorPort(process2.execArgv).concat(args);
          proc = childProcess.spawn(process2.argv[0], args, { stdio: "inherit" });
        } else {
          proc = childProcess.spawn(executableFile, args, { stdio: "inherit" });
        }
      } else {
        this._checkForMissingExecutable(executableFile, executableDir, subcommand._name);
        args.unshift(executableFile);
        args = incrementNodeInspectorPort(process2.execArgv).concat(args);
        proc = childProcess.spawn(process2.execPath, args, { stdio: "inherit" });
      }
      if (!proc.killed) {
        const signals = ["SIGUSR1", "SIGUSR2", "SIGTERM", "SIGINT", "SIGHUP"];
        signals.forEach((signal) => {
          process2.on(signal, () => {
            if (proc.killed === false && proc.exitCode === null) {
              proc.kill(signal);
            }
          });
        });
      }
      const exitCallback = this._exitCallback;
      proc.on("close", (code) => {
        code = code ?? 1;
        if (!exitCallback) {
          process2.exit(code);
        } else {
          exitCallback(new CommanderError(code, "commander.executeSubCommandAsync", "(close)"));
        }
      });
      proc.on("error", (err) => {
        if (err.code === "ENOENT") {
          this._checkForMissingExecutable(executableFile, executableDir, subcommand._name);
        } else if (err.code === "EACCES") {
          throw new Error(`'${executableFile}' not executable`);
        }
        if (!exitCallback) {
          process2.exit(1);
        } else {
          const wrappedError = new CommanderError(1, "commander.executeSubCommandAsync", "(error)");
          wrappedError.nestedError = err;
          exitCallback(wrappedError);
        }
      });
      this.runningCommand = proc;
    }
    _dispatchSubcommand(commandName, operands, unknown) {
      const subCommand = this._findCommand(commandName);
      if (!subCommand)
        this.help({ error: true });
      subCommand._prepareForParse();
      let promiseChain;
      promiseChain = this._chainOrCallSubCommandHook(promiseChain, subCommand, "preSubcommand");
      promiseChain = this._chainOrCall(promiseChain, () => {
        if (subCommand._executableHandler) {
          this._executeSubCommand(subCommand, operands.concat(unknown));
        } else {
          return subCommand._parseCommand(operands, unknown);
        }
      });
      return promiseChain;
    }
    _dispatchHelpCommand(subcommandName) {
      if (!subcommandName) {
        this.help();
      }
      const subCommand = this._findCommand(subcommandName);
      if (subCommand && !subCommand._executableHandler) {
        subCommand.help();
      }
      return this._dispatchSubcommand(subcommandName, [], [this._getHelpOption()?.long ?? this._getHelpOption()?.short ?? "--help"]);
    }
    _checkNumberOfArguments() {
      this.registeredArguments.forEach((arg, i) => {
        if (arg.required && this.args[i] == null) {
          this.missingArgument(arg.name());
        }
      });
      if (this.registeredArguments.length > 0 && this.registeredArguments[this.registeredArguments.length - 1].variadic) {
        return;
      }
      if (this.args.length > this.registeredArguments.length) {
        this._excessArguments(this.args);
      }
    }
    _processArguments() {
      const myParseArg = (argument, value, previous) => {
        let parsedValue = value;
        if (value !== null && argument.parseArg) {
          const invalidValueMessage = `error: command-argument value '${value}' is invalid for argument '${argument.name()}'.`;
          parsedValue = this._callParseArg(argument, value, previous, invalidValueMessage);
        }
        return parsedValue;
      };
      this._checkNumberOfArguments();
      const processedArgs = [];
      this.registeredArguments.forEach((declaredArg, index) => {
        let value = declaredArg.defaultValue;
        if (declaredArg.variadic) {
          if (index < this.args.length) {
            value = this.args.slice(index);
            if (declaredArg.parseArg) {
              value = value.reduce((processed, v) => {
                return myParseArg(declaredArg, v, processed);
              }, declaredArg.defaultValue);
            }
          } else if (value === undefined) {
            value = [];
          }
        } else if (index < this.args.length) {
          value = this.args[index];
          if (declaredArg.parseArg) {
            value = myParseArg(declaredArg, value, declaredArg.defaultValue);
          }
        }
        processedArgs[index] = value;
      });
      this.processedArgs = processedArgs;
    }
    _chainOrCall(promise, fn) {
      if (promise && promise.then && typeof promise.then === "function") {
        return promise.then(() => fn());
      }
      return fn();
    }
    _chainOrCallHooks(promise, event) {
      let result = promise;
      const hooks = [];
      this._getCommandAndAncestors().reverse().filter((cmd) => cmd._lifeCycleHooks[event] !== undefined).forEach((hookedCommand) => {
        hookedCommand._lifeCycleHooks[event].forEach((callback) => {
          hooks.push({ hookedCommand, callback });
        });
      });
      if (event === "postAction") {
        hooks.reverse();
      }
      hooks.forEach((hookDetail) => {
        result = this._chainOrCall(result, () => {
          return hookDetail.callback(hookDetail.hookedCommand, this);
        });
      });
      return result;
    }
    _chainOrCallSubCommandHook(promise, subCommand, event) {
      let result = promise;
      if (this._lifeCycleHooks[event] !== undefined) {
        this._lifeCycleHooks[event].forEach((hook) => {
          result = this._chainOrCall(result, () => {
            return hook(this, subCommand);
          });
        });
      }
      return result;
    }
    _parseCommand(operands, unknown) {
      const parsed = this.parseOptions(unknown);
      this._parseOptionsEnv();
      this._parseOptionsImplied();
      operands = operands.concat(parsed.operands);
      unknown = parsed.unknown;
      this.args = operands.concat(unknown);
      if (operands && this._findCommand(operands[0])) {
        return this._dispatchSubcommand(operands[0], operands.slice(1), unknown);
      }
      if (this._getHelpCommand() && operands[0] === this._getHelpCommand().name()) {
        return this._dispatchHelpCommand(operands[1]);
      }
      if (this._defaultCommandName) {
        this._outputHelpIfRequested(unknown);
        return this._dispatchSubcommand(this._defaultCommandName, operands, unknown);
      }
      if (this.commands.length && this.args.length === 0 && !this._actionHandler && !this._defaultCommandName) {
        this.help({ error: true });
      }
      this._outputHelpIfRequested(parsed.unknown);
      this._checkForMissingMandatoryOptions();
      this._checkForConflictingOptions();
      const checkForUnknownOptions = () => {
        if (parsed.unknown.length > 0) {
          this.unknownOption(parsed.unknown[0]);
        }
      };
      const commandEvent = `command:${this.name()}`;
      if (this._actionHandler) {
        checkForUnknownOptions();
        this._processArguments();
        let promiseChain;
        promiseChain = this._chainOrCallHooks(promiseChain, "preAction");
        promiseChain = this._chainOrCall(promiseChain, () => this._actionHandler(this.processedArgs));
        if (this.parent) {
          promiseChain = this._chainOrCall(promiseChain, () => {
            this.parent.emit(commandEvent, operands, unknown);
          });
        }
        promiseChain = this._chainOrCallHooks(promiseChain, "postAction");
        return promiseChain;
      }
      if (this.parent && this.parent.listenerCount(commandEvent)) {
        checkForUnknownOptions();
        this._processArguments();
        this.parent.emit(commandEvent, operands, unknown);
      } else if (operands.length) {
        if (this._findCommand("*")) {
          return this._dispatchSubcommand("*", operands, unknown);
        }
        if (this.listenerCount("command:*")) {
          this.emit("command:*", operands, unknown);
        } else if (this.commands.length) {
          this.unknownCommand();
        } else {
          checkForUnknownOptions();
          this._processArguments();
        }
      } else if (this.commands.length) {
        checkForUnknownOptions();
        this.help({ error: true });
      } else {
        checkForUnknownOptions();
        this._processArguments();
      }
    }
    _findCommand(name) {
      if (!name)
        return;
      return this.commands.find((cmd) => cmd._name === name || cmd._aliases.includes(name));
    }
    _findOption(arg) {
      return this.options.find((option) => option.is(arg));
    }
    _checkForMissingMandatoryOptions() {
      this._getCommandAndAncestors().forEach((cmd) => {
        cmd.options.forEach((anOption) => {
          if (anOption.mandatory && cmd.getOptionValue(anOption.attributeName()) === undefined) {
            cmd.missingMandatoryOptionValue(anOption);
          }
        });
      });
    }
    _checkForConflictingLocalOptions() {
      const definedNonDefaultOptions = this.options.filter((option) => {
        const optionKey = option.attributeName();
        if (this.getOptionValue(optionKey) === undefined) {
          return false;
        }
        return this.getOptionValueSource(optionKey) !== "default";
      });
      const optionsWithConflicting = definedNonDefaultOptions.filter((option) => option.conflictsWith.length > 0);
      optionsWithConflicting.forEach((option) => {
        const conflictingAndDefined = definedNonDefaultOptions.find((defined) => option.conflictsWith.includes(defined.attributeName()));
        if (conflictingAndDefined) {
          this._conflictingOption(option, conflictingAndDefined);
        }
      });
    }
    _checkForConflictingOptions() {
      this._getCommandAndAncestors().forEach((cmd) => {
        cmd._checkForConflictingLocalOptions();
      });
    }
    parseOptions(argv) {
      const operands = [];
      const unknown = [];
      let dest = operands;
      const args = argv.slice();
      function maybeOption(arg) {
        return arg.length > 1 && arg[0] === "-";
      }
      let activeVariadicOption = null;
      while (args.length) {
        const arg = args.shift();
        if (arg === "--") {
          if (dest === unknown)
            dest.push(arg);
          dest.push(...args);
          break;
        }
        if (activeVariadicOption && !maybeOption(arg)) {
          this.emit(`option:${activeVariadicOption.name()}`, arg);
          continue;
        }
        activeVariadicOption = null;
        if (maybeOption(arg)) {
          const option = this._findOption(arg);
          if (option) {
            if (option.required) {
              const value = args.shift();
              if (value === undefined)
                this.optionMissingArgument(option);
              this.emit(`option:${option.name()}`, value);
            } else if (option.optional) {
              let value = null;
              if (args.length > 0 && !maybeOption(args[0])) {
                value = args.shift();
              }
              this.emit(`option:${option.name()}`, value);
            } else {
              this.emit(`option:${option.name()}`);
            }
            activeVariadicOption = option.variadic ? option : null;
            continue;
          }
        }
        if (arg.length > 2 && arg[0] === "-" && arg[1] !== "-") {
          const option = this._findOption(`-${arg[1]}`);
          if (option) {
            if (option.required || option.optional && this._combineFlagAndOptionalValue) {
              this.emit(`option:${option.name()}`, arg.slice(2));
            } else {
              this.emit(`option:${option.name()}`);
              args.unshift(`-${arg.slice(2)}`);
            }
            continue;
          }
        }
        if (/^--[^=]+=/.test(arg)) {
          const index = arg.indexOf("=");
          const option = this._findOption(arg.slice(0, index));
          if (option && (option.required || option.optional)) {
            this.emit(`option:${option.name()}`, arg.slice(index + 1));
            continue;
          }
        }
        if (maybeOption(arg)) {
          dest = unknown;
        }
        if ((this._enablePositionalOptions || this._passThroughOptions) && operands.length === 0 && unknown.length === 0) {
          if (this._findCommand(arg)) {
            operands.push(arg);
            if (args.length > 0)
              unknown.push(...args);
            break;
          } else if (this._getHelpCommand() && arg === this._getHelpCommand().name()) {
            operands.push(arg);
            if (args.length > 0)
              operands.push(...args);
            break;
          } else if (this._defaultCommandName) {
            unknown.push(arg);
            if (args.length > 0)
              unknown.push(...args);
            break;
          }
        }
        if (this._passThroughOptions) {
          dest.push(arg);
          if (args.length > 0)
            dest.push(...args);
          break;
        }
        dest.push(arg);
      }
      return { operands, unknown };
    }
    opts() {
      if (this._storeOptionsAsProperties) {
        const result = {};
        const len = this.options.length;
        for (let i = 0;i < len; i++) {
          const key = this.options[i].attributeName();
          result[key] = key === this._versionOptionName ? this._version : this[key];
        }
        return result;
      }
      return this._optionValues;
    }
    optsWithGlobals() {
      return this._getCommandAndAncestors().reduce((combinedOptions, cmd) => Object.assign(combinedOptions, cmd.opts()), {});
    }
    error(message, errorOptions) {
      this._outputConfiguration.outputError(`${message}
`, this._outputConfiguration.writeErr);
      if (typeof this._showHelpAfterError === "string") {
        this._outputConfiguration.writeErr(`${this._showHelpAfterError}
`);
      } else if (this._showHelpAfterError) {
        this._outputConfiguration.writeErr(`
`);
        this.outputHelp({ error: true });
      }
      const config = errorOptions || {};
      const exitCode = config.exitCode || 1;
      const code = config.code || "commander.error";
      this._exit(exitCode, code, message);
    }
    _parseOptionsEnv() {
      this.options.forEach((option) => {
        if (option.envVar && option.envVar in process2.env) {
          const optionKey = option.attributeName();
          if (this.getOptionValue(optionKey) === undefined || ["default", "config", "env"].includes(this.getOptionValueSource(optionKey))) {
            if (option.required || option.optional) {
              this.emit(`optionEnv:${option.name()}`, process2.env[option.envVar]);
            } else {
              this.emit(`optionEnv:${option.name()}`);
            }
          }
        }
      });
    }
    _parseOptionsImplied() {
      const dualHelper = new DualOptions(this.options);
      const hasCustomOptionValue = (optionKey) => {
        return this.getOptionValue(optionKey) !== undefined && !["default", "implied"].includes(this.getOptionValueSource(optionKey));
      };
      this.options.filter((option) => option.implied !== undefined && hasCustomOptionValue(option.attributeName()) && dualHelper.valueFromOption(this.getOptionValue(option.attributeName()), option)).forEach((option) => {
        Object.keys(option.implied).filter((impliedKey) => !hasCustomOptionValue(impliedKey)).forEach((impliedKey) => {
          this.setOptionValueWithSource(impliedKey, option.implied[impliedKey], "implied");
        });
      });
    }
    missingArgument(name) {
      const message = `error: missing required argument '${name}'`;
      this.error(message, { code: "commander.missingArgument" });
    }
    optionMissingArgument(option) {
      const message = `error: option '${option.flags}' argument missing`;
      this.error(message, { code: "commander.optionMissingArgument" });
    }
    missingMandatoryOptionValue(option) {
      const message = `error: required option '${option.flags}' not specified`;
      this.error(message, { code: "commander.missingMandatoryOptionValue" });
    }
    _conflictingOption(option, conflictingOption) {
      const findBestOptionFromValue = (option2) => {
        const optionKey = option2.attributeName();
        const optionValue = this.getOptionValue(optionKey);
        const negativeOption = this.options.find((target) => target.negate && optionKey === target.attributeName());
        const positiveOption = this.options.find((target) => !target.negate && optionKey === target.attributeName());
        if (negativeOption && (negativeOption.presetArg === undefined && optionValue === false || negativeOption.presetArg !== undefined && optionValue === negativeOption.presetArg)) {
          return negativeOption;
        }
        return positiveOption || option2;
      };
      const getErrorMessage = (option2) => {
        const bestOption = findBestOptionFromValue(option2);
        const optionKey = bestOption.attributeName();
        const source = this.getOptionValueSource(optionKey);
        if (source === "env") {
          return `environment variable '${bestOption.envVar}'`;
        }
        return `option '${bestOption.flags}'`;
      };
      const message = `error: ${getErrorMessage(option)} cannot be used with ${getErrorMessage(conflictingOption)}`;
      this.error(message, { code: "commander.conflictingOption" });
    }
    unknownOption(flag) {
      if (this._allowUnknownOption)
        return;
      let suggestion = "";
      if (flag.startsWith("--") && this._showSuggestionAfterError) {
        let candidateFlags = [];
        let command = this;
        do {
          const moreFlags = command.createHelp().visibleOptions(command).filter((option) => option.long).map((option) => option.long);
          candidateFlags = candidateFlags.concat(moreFlags);
          command = command.parent;
        } while (command && !command._enablePositionalOptions);
        suggestion = suggestSimilar(flag, candidateFlags);
      }
      const message = `error: unknown option '${flag}'${suggestion}`;
      this.error(message, { code: "commander.unknownOption" });
    }
    _excessArguments(receivedArgs) {
      if (this._allowExcessArguments)
        return;
      const expected = this.registeredArguments.length;
      const s = expected === 1 ? "" : "s";
      const forSubcommand = this.parent ? ` for '${this.name()}'` : "";
      const message = `error: too many arguments${forSubcommand}. Expected ${expected} argument${s} but got ${receivedArgs.length}.`;
      this.error(message, { code: "commander.excessArguments" });
    }
    unknownCommand() {
      const unknownName = this.args[0];
      let suggestion = "";
      if (this._showSuggestionAfterError) {
        const candidateNames = [];
        this.createHelp().visibleCommands(this).forEach((command) => {
          candidateNames.push(command.name());
          if (command.alias())
            candidateNames.push(command.alias());
        });
        suggestion = suggestSimilar(unknownName, candidateNames);
      }
      const message = `error: unknown command '${unknownName}'${suggestion}`;
      this.error(message, { code: "commander.unknownCommand" });
    }
    version(str, flags, description) {
      if (str === undefined)
        return this._version;
      this._version = str;
      flags = flags || "-V, --version";
      description = description || "output the version number";
      const versionOption = this.createOption(flags, description);
      this._versionOptionName = versionOption.attributeName();
      this._registerOption(versionOption);
      this.on("option:" + versionOption.name(), () => {
        this._outputConfiguration.writeOut(`${str}
`);
        this._exit(0, "commander.version", str);
      });
      return this;
    }
    description(str, argsDescription) {
      if (str === undefined && argsDescription === undefined)
        return this._description;
      this._description = str;
      if (argsDescription) {
        this._argsDescription = argsDescription;
      }
      return this;
    }
    summary(str) {
      if (str === undefined)
        return this._summary;
      this._summary = str;
      return this;
    }
    alias(alias) {
      if (alias === undefined)
        return this._aliases[0];
      let command = this;
      if (this.commands.length !== 0 && this.commands[this.commands.length - 1]._executableHandler) {
        command = this.commands[this.commands.length - 1];
      }
      if (alias === command._name)
        throw new Error("Command alias can't be the same as its name");
      const matchingCommand = this.parent?._findCommand(alias);
      if (matchingCommand) {
        const existingCmd = [matchingCommand.name()].concat(matchingCommand.aliases()).join("|");
        throw new Error(`cannot add alias '${alias}' to command '${this.name()}' as already have command '${existingCmd}'`);
      }
      command._aliases.push(alias);
      return this;
    }
    aliases(aliases) {
      if (aliases === undefined)
        return this._aliases;
      aliases.forEach((alias) => this.alias(alias));
      return this;
    }
    usage(str) {
      if (str === undefined) {
        if (this._usage)
          return this._usage;
        const args = this.registeredArguments.map((arg) => {
          return humanReadableArgName(arg);
        });
        return [].concat(this.options.length || this._helpOption !== null ? "[options]" : [], this.commands.length ? "[command]" : [], this.registeredArguments.length ? args : []).join(" ");
      }
      this._usage = str;
      return this;
    }
    name(str) {
      if (str === undefined)
        return this._name;
      this._name = str;
      return this;
    }
    nameFromFilename(filename) {
      this._name = path.basename(filename, path.extname(filename));
      return this;
    }
    executableDir(path2) {
      if (path2 === undefined)
        return this._executableDir;
      this._executableDir = path2;
      return this;
    }
    helpInformation(contextOptions) {
      const helper = this.createHelp();
      const context = this._getOutputContext(contextOptions);
      helper.prepareContext({
        error: context.error,
        helpWidth: context.helpWidth,
        outputHasColors: context.hasColors
      });
      const text = helper.formatHelp(this, helper);
      if (context.hasColors)
        return text;
      return this._outputConfiguration.stripColor(text);
    }
    _getOutputContext(contextOptions) {
      contextOptions = contextOptions || {};
      const error = !!contextOptions.error;
      let baseWrite;
      let hasColors;
      let helpWidth;
      if (error) {
        baseWrite = (str) => this._outputConfiguration.writeErr(str);
        hasColors = this._outputConfiguration.getErrHasColors();
        helpWidth = this._outputConfiguration.getErrHelpWidth();
      } else {
        baseWrite = (str) => this._outputConfiguration.writeOut(str);
        hasColors = this._outputConfiguration.getOutHasColors();
        helpWidth = this._outputConfiguration.getOutHelpWidth();
      }
      const write = (str) => {
        if (!hasColors)
          str = this._outputConfiguration.stripColor(str);
        return baseWrite(str);
      };
      return { error, write, hasColors, helpWidth };
    }
    outputHelp(contextOptions) {
      let deprecatedCallback;
      if (typeof contextOptions === "function") {
        deprecatedCallback = contextOptions;
        contextOptions = undefined;
      }
      const outputContext = this._getOutputContext(contextOptions);
      const eventContext = {
        error: outputContext.error,
        write: outputContext.write,
        command: this
      };
      this._getCommandAndAncestors().reverse().forEach((command) => command.emit("beforeAllHelp", eventContext));
      this.emit("beforeHelp", eventContext);
      let helpInformation = this.helpInformation({ error: outputContext.error });
      if (deprecatedCallback) {
        helpInformation = deprecatedCallback(helpInformation);
        if (typeof helpInformation !== "string" && !Buffer.isBuffer(helpInformation)) {
          throw new Error("outputHelp callback must return a string or a Buffer");
        }
      }
      outputContext.write(helpInformation);
      if (this._getHelpOption()?.long) {
        this.emit(this._getHelpOption().long);
      }
      this.emit("afterHelp", eventContext);
      this._getCommandAndAncestors().forEach((command) => command.emit("afterAllHelp", eventContext));
    }
    helpOption(flags, description) {
      if (typeof flags === "boolean") {
        if (flags) {
          this._helpOption = this._helpOption ?? undefined;
        } else {
          this._helpOption = null;
        }
        return this;
      }
      flags = flags ?? "-h, --help";
      description = description ?? "display help for command";
      this._helpOption = this.createOption(flags, description);
      return this;
    }
    _getHelpOption() {
      if (this._helpOption === undefined) {
        this.helpOption(undefined, undefined);
      }
      return this._helpOption;
    }
    addHelpOption(option) {
      this._helpOption = option;
      return this;
    }
    help(contextOptions) {
      this.outputHelp(contextOptions);
      let exitCode = Number(process2.exitCode ?? 0);
      if (exitCode === 0 && contextOptions && typeof contextOptions !== "function" && contextOptions.error) {
        exitCode = 1;
      }
      this._exit(exitCode, "commander.help", "(outputHelp)");
    }
    addHelpText(position, text) {
      const allowedValues = ["beforeAll", "before", "after", "afterAll"];
      if (!allowedValues.includes(position)) {
        throw new Error(`Unexpected value for position to addHelpText.
Expecting one of '${allowedValues.join("', '")}'`);
      }
      const helpEvent = `${position}Help`;
      this.on(helpEvent, (context) => {
        let helpStr;
        if (typeof text === "function") {
          helpStr = text({ error: context.error, command: context.command });
        } else {
          helpStr = text;
        }
        if (helpStr) {
          context.write(`${helpStr}
`);
        }
      });
      return this;
    }
    _outputHelpIfRequested(args) {
      const helpOption = this._getHelpOption();
      const helpRequested = helpOption && args.find((arg) => helpOption.is(arg));
      if (helpRequested) {
        this.outputHelp();
        this._exit(0, "commander.helpDisplayed", "(outputHelp)");
      }
    }
  }
  function incrementNodeInspectorPort(args) {
    return args.map((arg) => {
      if (!arg.startsWith("--inspect")) {
        return arg;
      }
      let debugOption;
      let debugHost = "127.0.0.1";
      let debugPort = "9229";
      let match;
      if ((match = arg.match(/^(--inspect(-brk)?)$/)) !== null) {
        debugOption = match[1];
      } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+)$/)) !== null) {
        debugOption = match[1];
        if (/^\d+$/.test(match[3])) {
          debugPort = match[3];
        } else {
          debugHost = match[3];
        }
      } else if ((match = arg.match(/^(--inspect(-brk|-port)?)=([^:]+):(\d+)$/)) !== null) {
        debugOption = match[1];
        debugHost = match[3];
        debugPort = match[4];
      }
      if (debugOption && debugPort !== "0") {
        return `${debugOption}=${debugHost}:${parseInt(debugPort) + 1}`;
      }
      return arg;
    });
  }
  function useColor() {
    if (process2.env.NO_COLOR || process2.env.FORCE_COLOR === "0" || process2.env.FORCE_COLOR === "false")
      return false;
    if (process2.env.FORCE_COLOR || process2.env.CLICOLOR_FORCE !== undefined)
      return true;
    return;
  }
  exports.Command = Command;
  exports.useColor = useColor;
});

// ../../node_modules/commander/index.js
var require_commander = __commonJS((exports) => {
  var { Argument } = require_argument();
  var { Command } = require_command();
  var { CommanderError, InvalidArgumentError } = require_error();
  var { Help } = require_help();
  var { Option } = require_option();
  exports.program = new Command;
  exports.createCommand = (name) => new Command(name);
  exports.createOption = (flags, description) => new Option(flags, description);
  exports.createArgument = (name, description) => new Argument(name, description);
  exports.Command = Command;
  exports.Option = Option;
  exports.Argument = Argument;
  exports.Help = Help;
  exports.CommanderError = CommanderError;
  exports.InvalidArgumentError = InvalidArgumentError;
  exports.InvalidOptionArgumentError = InvalidArgumentError;
});

// src/client.ts
function envelopeMessage(body) {
  try {
    const parsed = JSON.parse(body);
    if (parsed && typeof parsed.error === "object" && parsed.error && typeof parsed.error.message === "string") {
      const msg = parsed.error.message.trim();
      return msg || null;
    }
  } catch {}
  return null;
}
function parseHolder(body) {
  try {
    return JSON.parse(body).holder;
  } catch {
    return;
  }
}
function backoffMs(attempt) {
  return 300 * Math.pow(2, attempt) + Math.floor(Math.random() * 200);
}

class ShipFlowClient {
  baseUrl;
  apiKey;
  refreshToken;
  onRefreshed;
  fetchImpl;
  sleep;
  constructor(opts) {
    this.baseUrl = opts.baseUrl.replace(/\/+$/, "");
    this.apiKey = opts.jwt || opts.apiKey;
    this.refreshToken = opts.refreshToken;
    this.onRefreshed = opts.onRefreshed;
    this.fetchImpl = opts.fetch ?? fetch;
    this.sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  }
  static REQUEST_TIMEOUT_MS = 60000;
  static UPLOAD_TIMEOUT_MS = 180000;
  static ROUTE_TIMEOUT_MS = 180000;
  authedFetch(method, path, body, timeoutMs = ShipFlowClient.REQUEST_TIMEOUT_MS) {
    const headers = { "Content-Type": "application/json" };
    if (this.apiKey)
      headers["Authorization"] = `Bearer ${this.apiKey}`;
    return this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs)
    });
  }
  async fetchWithRefresh(url, init) {
    const withAuth = () => {
      const headers = new Headers(init.headers);
      if (this.apiKey)
        headers.set("Authorization", `Bearer ${this.apiKey}`);
      return { signal: AbortSignal.timeout(ShipFlowClient.UPLOAD_TIMEOUT_MS), ...init, headers };
    };
    let res = await this.fetchImpl(url, withAuth());
    if (res.status === 401 && this.refreshToken && await this.tryRefresh()) {
      res = await this.fetchImpl(url, withAuth());
    }
    return res;
  }
  async toResult(res) {
    if (!res.ok) {
      const text2 = await res.text().catch(() => res.statusText);
      throw new ApiError(res.status, text2);
    }
    const text = await res.text();
    if (!text)
      return;
    return JSON.parse(text);
  }
  async request(method, path, body, timeoutMs) {
    const retriable = method.toUpperCase() === "GET";
    const maxAttempts = retriable ? 3 : 1;
    let lastErr;
    for (let attempt = 0;attempt < maxAttempts; attempt++) {
      try {
        let res = await this.authedFetch(method, path, body, timeoutMs);
        if (res.status === 401 && this.refreshToken && await this.tryRefresh()) {
          res = await this.authedFetch(method, path, body, timeoutMs);
        }
        if (retriable && res.status >= 500 && attempt < maxAttempts - 1) {
          await this.sleep(backoffMs(attempt));
          continue;
        }
        return this.toResult(res);
      } catch (e) {
        lastErr = e;
        if (retriable && attempt < maxAttempts - 1) {
          await this.sleep(backoffMs(attempt));
          continue;
        }
        throw e;
      }
    }
    throw lastErr ?? new Error("request failed");
  }
  async tryRefresh() {
    const rt = this.refreshToken;
    if (!rt)
      return false;
    this.refreshToken = undefined;
    try {
      const res = await this.fetchImpl(`${this.baseUrl}/api/v1/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken: rt })
      });
      if (!res.ok)
        return false;
      const data = JSON.parse(await res.text());
      this.apiKey = data.token;
      this.refreshToken = data.refreshToken;
      const expiresAt = Math.floor(Date.now() / 1000) + 24 * 60 * 60;
      this.onRefreshed?.({ token: data.token, refreshToken: data.refreshToken, expiresAt });
      return true;
    } catch {
      return false;
    }
  }
  async listRepos(org) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/repos`);
  }
  async getRepo(org, repo) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/repos/${encodeURIComponent(repo)}`);
  }
  async getProtection(org) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/protection`);
  }
  async applyProtection(org) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/protection/apply`);
  }
  async updateWorkflow(org, repo, workflowType, body) {
    return this.request("PUT", `/api/v1/orgs/${encodeURIComponent(org)}/repos/${encodeURIComponent(repo)}/workflows/${encodeURIComponent(workflowType)}`, body);
  }
  async listDeadLetters(org, cursor = "", limit = 20) {
    const query = new URLSearchParams({ limit: String(limit) });
    if (cursor)
      query.set("cursor", cursor);
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/dead-letters?${query}`);
  }
  async removeDeadLetter(org, id) {
    return this.request("DELETE", `/api/v1/orgs/${encodeURIComponent(org)}/dead-letters/${encodeURIComponent(id)}`);
  }
  async replayDeadLetter(org, id) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/dead-letters/${encodeURIComponent(id)}/replay`);
  }
  async listActivity(org, params) {
    const qs = new URLSearchParams;
    if (params?.cursor)
      qs.set("cursor", params.cursor);
    if (params?.limit)
      qs.set("limit", String(params.limit));
    const query = qs.toString();
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/activity${query ? `?${query}` : ""}`);
  }
  async getStats(org) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/stats`);
  }
  async getTokenStats(org, days = 30) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/stats/tokens?days=${encodeURIComponent(String(days))}`);
  }
  async getOrg(org) {
    return this.request("GET", `/api/v1/orgs/${org}`);
  }
  async listChannels(org) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/channels`);
  }
  async addChannel(org, body) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/channels`, body);
  }
  async exchangeGhToken(ghToken) {
    return this.request("POST", `/api/v1/auth/token`, { access_token: ghToken });
  }
  async connectWithToken(ghToken, org) {
    return this.request("POST", `/api/v1/auth/token-connect`, { github_token: ghToken, org });
  }
  async refreshJWT(refreshToken) {
    return this.request("POST", `/api/v1/auth/refresh`, { refreshToken });
  }
  async getRepoByFullName(org, owner, repo) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/repos/by-fullname/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`);
  }
  async transferRepo(org, owner, repo, newFullName) {
    return this.request("PATCH", `/api/v1/orgs/${encodeURIComponent(org)}/repos/by-fullname/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`, { newFullName });
  }
  async deactivateRepo(org, owner, repo) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/repos/by-fullname/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/deactivate`);
  }
  async reconnectRepo(org, owner, repo) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/repos/by-fullname/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/reconnect`);
  }
  async getTriage(org, projectId, repo, issueNumber) {
    const qs = new URLSearchParams({ repo, issue: String(issueNumber) });
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/triage?${qs}`);
  }
  async routeIssue(org, projectId, number, body) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/issues/${number}/route`, body, ShipFlowClient.ROUTE_TIMEOUT_MS);
  }
  async matchPrecedent(org, projectId, body) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/precedents/match`, body);
  }
  async signal(org, projectId, refKind, number, action, body) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/${refKind}/${number}/${action}`, body);
  }
  async reviewClaim(org, projectId, number, body) {
    return this.signal(org, projectId, "prs", number, "review-claim", body);
  }
  async reviewRelease(org, projectId, number, body) {
    return this.signal(org, projectId, "prs", number, "review-release", body);
  }
  async attachEvidence(org, projectId, number, opts) {
    const form = new FormData;
    form.set("repo", opts.repo);
    if (opts.pr)
      form.set("pr", String(opts.pr));
    if (opts.previewUrl)
      form.set("previewUrl", opts.previewUrl);
    if (opts.caption)
      form.set("caption", opts.caption);
    for (const l of opts.labels ?? [])
      form.append("pairLabel", l);
    for (const c of opts.beforeCaptions ?? [])
      form.append("beforeCaption", c);
    for (const c of opts.afterCaptions ?? [])
      form.append("afterCaption", c);
    for (const c of opts.actualCaptions ?? [])
      form.append("actualCaption", c);
    for (const c of opts.imageCaptions ?? [])
      form.append("imageCaption", c);
    for (const tf of opts.touched ?? [])
      form.append("touched", tf);
    const appendAll = (field, imgs) => {
      for (const img of imgs ?? [])
        form.append(field, new Blob([img.data]), img.filename);
    };
    appendAll("before", opts.before);
    appendAll("after", opts.after);
    appendAll("actual", opts.actual);
    appendAll("images", opts.images);
    const appendUrls = (urlField, nameField, items) => {
      for (const it of items ?? []) {
        form.append(urlField, it.url);
        form.append(nameField, it.filename);
      }
    };
    appendUrls("beforeUrl", "beforeFilename", opts.beforeUrls);
    appendUrls("afterUrl", "afterFilename", opts.afterUrls);
    appendUrls("actualUrl", "actualFilename", opts.actualUrls);
    appendUrls("imageUrl", "imageFilename", opts.imageUrls);
    const res = await this.fetchWithRefresh(`${this.baseUrl}/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/issues/${number}/evidence`, { method: "POST", body: form });
    if (!res.ok) {
      throw new ApiError(res.status, await res.text().catch(() => res.statusText));
    }
    return res.json();
  }
  async uploadMedia(org, projectId, files) {
    const form = new FormData;
    for (const f of files)
      form.append("files", new Blob([f.data]), f.filename);
    const res = await this.fetchWithRefresh(`${this.baseUrl}/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/media`, { method: "POST", body: form });
    if (!res.ok) {
      throw new ApiError(res.status, await res.text().catch(() => res.statusText));
    }
    return res.json();
  }
  async claimIssue(org, projectId, number, body) {
    try {
      const res = await this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/issues/${number}/claim`, body);
      return {
        claim: res?.claim ?? null,
        reflectionWarnings: Array.isArray(res?.reflectionWarnings) ? res.reflectionWarnings : []
      };
    } catch (e) {
      if (e instanceof ApiError && e.status === 409) {
        let holder;
        try {
          holder = JSON.parse(e.body).holder;
        } catch {}
        throw new ClaimConflictError(holder);
      }
      throw e;
    }
  }
  async currentClaimActor(org) {
    const value = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/members/me`);
    if (value?.status !== "active" || typeof value.githubLogin !== "string" || !value.githubLogin.trim()) {
      throw new Error("Active ShipFlow membership identity is unavailable");
    }
    return value.githubLogin;
  }
  async closeClaims(org, projectId) {
    const value = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/claims`);
    if (!Array.isArray(value?.claims))
      throw new Error("Claim collection is unavailable");
    return value.claims;
  }
  async listClaims(org, projectId) {
    const res = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/claims`);
    return res?.claims ?? [];
  }
  async getTakeover(org) {
    const res = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/agent/takeover`);
    return res ?? { active: false };
  }
  async takeOverTenant(org, body) {
    try {
      const res = await this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/agent/takeover`, body);
      if (!res?.takeover)
        throw new Error("takeover response carried no lease");
      return res.takeover;
    } catch (e) {
      if (e instanceof ApiError && e.status === 409)
        throw new TakeoverConflictError(parseHolder(e.body));
      throw e;
    }
  }
  async releaseTakeover(org) {
    try {
      const res = await this.request("DELETE", `/api/v1/orgs/${encodeURIComponent(org)}/agent/takeover`);
      return res?.released && res.takeover ? res.takeover : null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 409)
        throw new TakeoverConflictError(parseHolder(e.body));
      throw e;
    }
  }
  async nextAgentJob(org, opts = {}) {
    const q = new URLSearchParams;
    if (opts.wait !== undefined)
      q.set("wait", String(opts.wait));
    if (opts.agent)
      q.set("agent", opts.agent);
    const qs = q.size ? `?${q}` : "";
    try {
      const res = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/agent/jobs/next${qs}`);
      return res?.job ?? null;
    } catch (e) {
      if (e instanceof ApiError && e.status === 409)
        throw new TakeoverConflictError(parseHolder(e.body));
      throw e;
    }
  }
  async finishAgentJob(org, jobId, result) {
    await this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/agent/jobs/${encodeURIComponent(jobId)}/result`, result);
  }
  async createAgentToolCall(org, jobId, call, wait = 20) {
    const res = await this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/agent/jobs/${encodeURIComponent(jobId)}/tool-calls?wait=${wait}`, call);
    return res.toolCall;
  }
  async getAgentToolCall(org, jobId, callId, wait = 20) {
    const res = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/agent/jobs/${encodeURIComponent(jobId)}/tool-calls/${encodeURIComponent(callId)}?wait=${wait}`);
    return res.toolCall;
  }
  async createCapabilityRequest(org, projectId, body) {
    const res = await this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/capability-requests`, body);
    return res.capabilityRequest;
  }
  async listCapabilityRequests(org, projectId, status) {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    const res = await this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/capability-requests${qs}`);
    return res?.capabilityRequests ?? [];
  }
  async triggerRelease(org, projectId, body) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/release`, body);
  }
  async triggerWorkflow(org, projectId, workflowType, inputs) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/workflows/${encodeURIComponent(workflowType)}/trigger`, inputs);
  }
  async getExecutionResult(org, execId) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/executions/${encodeURIComponent(execId)}/result`);
  }
  async getProjectStatus(org, projectId) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/status`);
  }
  async getFeatureMapping(org, projectId) {
    return this.request("GET", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/feature-mapping`);
  }
  async generateFeatureMapping(org, projectId) {
    return this.request("POST", `/api/v1/orgs/${encodeURIComponent(org)}/projects/${encodeURIComponent(projectId)}/feature-mapping/generate`);
  }
}
function resolveWorkflowRepo(repos, requested) {
  const name = requested.trim().toLowerCase();
  const matches = repos.filter((repo) => (name.includes("/") ? repo.fullName : repo.name).toLowerCase() === name);
  if (matches.length === 0) {
    throw new WorkflowTriggerError("REPO_NOT_FOUND", `Repository "${requested}" is not tracked in this organization.`);
  }
  if (matches.length > 1) {
    throw new WorkflowTriggerError("REPO_AMBIGUOUS", `Repository "${requested}" is ambiguous: ${matches.map((repo) => repo.fullName).join(", ")}. Use owner/repo.`);
  }
  return matches[0];
}
function resolveTriggerRepo(repos, requested) {
  const repo = resolveWorkflowRepo(repos, requested);
  if (!repo.projectId) {
    throw new WorkflowTriggerError("PROJECT_NOT_MAPPED", `Repository "${repo.fullName}" is not mapped to a project. Link it to a project before triggering a workflow.`);
  }
  return { ...repo, projectId: repo.projectId };
}
var ApiError, TakeoverConflictError, ClaimConflictError, WorkflowTriggerError;
var init_client = __esm(() => {
  ApiError = class ApiError extends Error {
    status;
    body;
    get code() {
      try {
        const code = JSON.parse(this.body)?.error?.code;
        return typeof code === "string" ? code : undefined;
      } catch {
        return;
      }
    }
    constructor(status, body) {
      super(`API error ${status}: ${envelopeMessage(body) ?? body}`);
      this.status = status;
      this.body = body;
      this.name = "ApiError";
    }
  };
  TakeoverConflictError = class TakeoverConflictError extends Error {
    holder;
    constructor(holder) {
      super(holder ? `tenant taken over by @${holder.actor}${holder.agent ? ` (${holder.agent})` : ""} until ${holder.expiresAt}` : "tenant taken over by another agent");
      this.holder = holder;
      this.name = "TakeoverConflictError";
    }
  };
  ClaimConflictError = class ClaimConflictError extends Error {
    holder;
    constructor(holder) {
      super(holder ? `issue claimed by ${holder.actor}${holder.agent ? ` (${holder.agent})` : ""} until ${holder.expiresAt}` : "issue already claimed");
      this.holder = holder;
      this.name = "ClaimConflictError";
    }
  };
  WorkflowTriggerError = class WorkflowTriggerError extends Error {
    code;
    constructor(code, message) {
      super(message);
      this.code = code;
      this.name = "WorkflowTriggerError";
    }
  };
});

// src/shipflow-contract-data.ts
var SHIPFLOW_CONTRACT;
var init_shipflow_contract_data = __esm(() => {
  SHIPFLOW_CONTRACT = {
    $comment: "Canonical ShipFlow contract (issue #179), a SIBLING of review-contract.json: the single source of truth for cross-surface ShipFlow constants that are NOT specific to the review packet — the workflow-type / execution-status / channel-type / plan-type taxonomies, the GitHub label palette + lifecycle label names, the hidden issue-lifecycle markers, and the message-readability word cap. These are shared by a BROADER audience than the two reviewers (the server webhook/issue handlers, the CLI issue/PR commands, and the dashboard), so they live beside — not inside — review-contract.json, whose scope stays exactly 'constants both reviewers share' and whose caps/lists/mirrors are left untouched. Mirrors (regenerate with `node scripts/sync-review-contract.mjs`; parity tests on all three sides fail on drift): apps/renaissshipflow-server/internal/shipflowcontract/shipflow-contract.json (go:embed, byte-identical), apps/renaissshipflow-cli/src/shipflow-contract-data.ts (generated), apps/renaissshipflow-dashboard/src/lib/shipflow-contract-data.ts (generated). Only the LITERALS are single-sourced — each consumer keeps its own MATCHING semantics (the server matches the escalation banner with a loose HasPrefix on markers.escalationBannerEmoji; the CLI matches with the stricter startsWith on markers.escalationBannerHeading).",
    version: 1,
    workflowTypes: {
      $comment: "The complete WorkflowType taxonomy. The Go domain.WorkflowType constants (domain/workflow.go — the dispatch source of truth, enumerated as domain.AllWorkflowTypes) are pinned to this list by a parity test, and the dashboard's WorkflowType union derives from it directly (typeof SHIPFLOW_CONTRACT.workflowTypes.values[number]). `uat_tests` is real (it has a Go runner + constant) and was missing from the dashboard union; `dependency_audit` was a phantom TS-only value with NO server constant or runner and has been removed (issue #179).",
      values: [
        "issue_triage",
        "commit_impact",
        "patch_notes",
        "regression_tests",
        "uat_tests",
        "weekly_summary",
        "planning_summary",
        "pr_notification",
        "pr_review",
        "bug_report_triage",
        "test_runner",
        "codebase_qa",
        "ios_release",
        "android_release"
      ]
    },
    executionStatuses: {
      $comment: "The complete domain.ExecutionStatus taxonomy (execution.go — the execution-list statuses the API emits), single-sourced per issue #185 exactly as #179 did for workflowTypes. Go's domain constants (enumerated as domain.AllExecutionStatuses) are pinned to this list by a parity test, the dashboard's ExecutionStatus union derives from it (any value the API can emit that the union misses white-screens StatusBadge), and a spec-accuracy test pins every execution-status enum in openapi.yaml to it (the spec had verified drift: `cancelled` was missing from ExecutionLog.status). NOT to be confused with the CLI's per-run gate statuses (pending/in_progress/success/failure/skipped) — that is a different server enum, renamed GateStatus in the CLI so this domain name stays unambiguous.",
      values: [
        "queued",
        "dispatched",
        "running",
        "completed",
        "failed",
        "cancelled",
        "skipped"
      ]
    },
    prReviewStages: {
      $comment: "The ordered stages of a pr_review run. The runner reports each one as execution progress at its start (progress.stage = id, stage_num = 1-based position, total_stages = list length), and the dashboard activity feed draws them as a stepper with these labels. The Go runner's stage list (workflow/pr_review_stages.go) is pinned to these ids by a parity test. A run can jump over a stage it does not run (review_verify=false skips verify).",
      values: [
        { id: "check", label: "Check PR" },
        { id: "diff", label: "Read diff" },
        { id: "context", label: "Gather context" },
        { id: "review", label: "Review" },
        { id: "verify", label: "Verify findings" },
        { id: "post", label: "Post review" }
      ]
    },
    channelTypes: {
      $comment: "The complete domain.ChannelType taxonomy (notification.go — notification delivery methods), single-sourced per issue #185. Go's domain.AllChannelTypes is pinned to this list by a parity test, the dashboard and CLI ChannelType unions derive from it, and a spec-accuracy test pins every channelType enum in openapi.yaml to it (the spec had verified drift: `telegram` was live everywhere but missing from NotificationChannel/CreateChannelRequest).",
      values: [
        "discord",
        "slack",
        "email",
        "webhook",
        "telegram",
        "whatsapp"
      ]
    },
    planTypes: {
      $comment: "The complete domain.PlanType taxonomy (tenant.go — subscription tiers), single-sourced per issue #185. Go's domain.AllPlanTypes is pinned to this list by a parity test, the dashboard and CLI PlanType unions derive from it, and a spec-accuracy test requires every plan enum in openapi.yaml to be a subset of it (full-list where the field is a stored plan; deliberate subsets like the upgrade-target [pro, enterprise] stay subsets).",
      values: [
        "free",
        "pro",
        "enterprise"
      ]
    },
    labels: {
      $comment: "ShipFlow's GitHub label palette + the lifecycle label NAMES. `colors` maps a label name to its 6-hex color; ShipFlow owns these colors and BOTH the server's ensureLabels and the CLI's ghEnsureLabel source this ONE map (pre-contract they were byte-identical copies, so a color edit on one side flip-flopped the label). `prefixColors` colors open-ended label groups by name prefix. `names` are the lifecycle labels the code references by MEANING (claim / escalation / approval / reporter-review / verify-failed); every `names` value is also a `colors` key (parity-tested). `needsReporterApproval` is the INTAKE gate (issue #448): an issue opened by an account outside the code org carries it until a trusted maintainer approves, and `isActionableForPickup` refuses to claim a carrier — so the loop cannot build work nobody in the org has green-lit. It is deliberately NOT `needsReporterReview`: that label is the #441 MERGE gate with its own confirmation-token grammar, and one reply must never release two different decisions. `verifyFailed` is applied by the post-deploy verifier when a PR's verification manifest has a failing assertion (issue #207) — it hooks the reporter ping and the follow-up auto-revert. `autoHarvested` marks issues the cross-reviewer finding harvester files from valid findings OTHER PR reviewers (gemini-code-assist, chatgpt-codex-connector) raised and ShipFlow missed (part of #56). `reviewing` is on a PR while the server's PR review runs on it, and a sweep removes it when no running review holds it (issue #1446). Repaint/matching semantics stay per-consumer — only the literals are shared.",
      colors: {
        bug: "d73a4a",
        enhancement: "a2eeef",
        feature: "a2eeef",
        task: "0052cc",
        "priority:low": "0e8a16",
        "priority:medium": "fbca04",
        "priority:high": "ff9f1c",
        "priority:critical": "e11d48",
        "severity:cosmetic": "c5def5",
        "severity:minor": "0e8a16",
        "severity:major": "ff9f1c",
        "severity:blocking": "e11d48",
        "\uD83E\uDD16 in-progress": "1d76db",
        "needs-reporter-review": "d4c5f9",
        "needs-reporter-approval": "c2a5f9",
        "needs-human": "d93f0b",
        "shipflow-approved": "0e8a16",
        "loop-proceed": "0e8a16",
        "auto-qa": "5319e7",
        "verify-failed": "b60205",
        "severity:critical": "b60205",
        "severity:high": "d93f0b",
        "severity:medium": "fbca04",
        "severity:low": "c2e0c6",
        "via-shipflow": "0e7490",
        "auto-harvested": "d876e3",
        "⏳ waiting-on": "fbca04",
        "loop-closed": "6f42c1",
        "\uD83D\uDD0D shipflow-reviewing": "bfd4f2"
      },
      prefixColors: {
        "category:": "5319e7",
        "area:": "c5def5",
        "epic:": "d4c5f9"
      },
      names: {
        inProgress: "\uD83E\uDD16 in-progress",
        needsReporterReview: "needs-reporter-review",
        needsReporterApproval: "needs-reporter-approval",
        needsHuman: "needs-human",
        shipflowApproved: "shipflow-approved",
        verifyFailed: "verify-failed",
        viaShipflow: "via-shipflow",
        autoHarvested: "auto-harvested",
        waitingOn: "⏳ waiting-on",
        loopClosed: "loop-closed",
        loopProceed: "loop-proceed",
        reviewing: "\uD83D\uDD0D shipflow-reviewing"
      }
    },
    markers: {
      $comment: "Hidden issue-lifecycle markers + the escalation-banner literals. `triaged` is stamped on every ShipFlow-created issue so the issues.opened webhook suppresses the redundant AI Issue Triage pass (server domain.IssueAutoTriagedMarker + CLI ghIssueCreate). `loop` marks loop-progress comments — matched by the server's needs-human auto-unblock, written by the loop per the skill contract. `interpretationNote` is the deliberate-reinterpretation flag a worker embeds in a PR body when it ships an off-brief reading of the ask (issue #190): the CLI intent gate (`pr automerge`/`pr ready`, via packet.hasInterpretationSignal) treats its presence as a first-class merge blocker so the human reporter confirms before it reaches production, and the server companion pings the reporter on the resulting needs-reporter-review label. `escalationBannerEmoji` (\uD83D\uDEA7) is what the server matches with a LOOSE HasPrefix (legacy comments depend on it). `escalationBannerHeading` is the stricter prefix the CLI matches with startsWith AND the opening of the CLI's rendered banner; it MUST start with escalationBannerEmoji (parity-tested), so a CLI-posted banner always satisfies the server's loose match. `verificationManifestHeading` is the section heading text a PR author uses to declare post-deploy verification assertions (issue #207); the server matches it tolerantly (case-insensitive, ignoring leading `#` and trailing punctuation) to extract the manifest, then posts its verdict comment stamped with `verificationComment`. `precedentContext` and `precedentApplied` are the decision-precedent-store markers (issue #210, slice 3). `precedentContext` is a HIDDEN OPEN-TOKEN the CLI appends to every `issue escalate <n> --reason` banner carrying the raw ask so the server's webhook capture can fingerprint the exact same text a later `precedents/match` lookup will — rendered as `<!-- shipflow:precedent-context cat=<category> q=<base64(reason)> -->` (the `cat=`/`q=` attributes are the CLI→server convention). `precedentApplied` is the OPEN-TOKEN on the auto-application disclosure comment (`\uD83D\uDD01 Auto-resolved per your #N decision`), rendered as `<!-- shipflow:precedent-applied pid=<id> -->`; the server's undo watcher matches it with a loose Contains and reads `pid=` to know which precedent a one-word `undo`/`no` reply reverses, and `commentIsLoopMachinery` learns it so a disclosure can never itself clear needs-human/needs-reporter-review. Both are OPEN tokens (no trailing `-->` in the literal) matched with Contains, like the escalation-banner emoji is matched with HasPrefix — the render closes the tag after the attributes. MATCHING SEMANTICS (issue #411 changed these deliberately — the note above used to read `Do NOT change these matching semantics`): `commentIsLoopMachinery` no longer denylists three specific markers, it matches `markerPrefix` — ANY `<!-- shipflow:` token — because a denylist of known shapes guarding an unbounded set of free-form agent prose fails OPEN on every new shape the loop invents (measured on PRs #401 and #405, which cleared a merge blocker nobody confirmed). `markerPrefix` is the OPEN token every ShipFlow marker starts with; a comment carrying any of them is machinery and can never stand in for a human decision. `loopReview` stamps the loop reviewer's verdict comment (CLI review-contract.ts renderFindingBody + `approve --comment`) — it was a CLI-local const the server could not see, which is exactly how #405 cleared its own gate. `approvedHead` is the OPEN token the approve command stamps on that same attestation comment, rendered as `<!-- shipflow:approved-head sha=<40hex> -->` (issue #637): `isApproved` / `classifyPR` / `mergeDecision` bind `shipflow-approved` to the reviewed head — a label without a matching SHA, or a missing/unreadable SHA, is not approved (fail closed). Quote-stripped and own-line-anchored. A clean rebase invalidates this slice; digest-equal keep-approval is a later product choice. `intentGateCleared` is the OPEN token on the server's attributable audit comment posted on EVERY `needs-reporter-review` removal, rendered as `<!-- shipflow:intent-gate-cleared by=<login> -->`; the CLI's intent gate reads it as the clearance artifact instead of trusting the bare `unlabeled` timeline event (see the `intentGate` section) — and reads it ANCHORED (own line, `by=<login> -->` shape) and ONLY from a bot/trusted-association author, because a bare Contains over every comment let anyone who can quote the literal disarm the gate permanently. `intentGateHint` stamps the server's one-time nudge posted when a human reply on a gated thread misses the release grammar; its presence is also how the nudge stays one-time (fail-stuck was previously invisible — the miss path only logged). `intentGateParentConfirm` is the OPEN token on the one-time nudge posted on a gated PR when a trusted confirm token landed on its parent issue instead (issue #557), rendered as `<!-- shipflow:intent-gate-parent-confirm id=<comment-id> -->`. It does NOT reuse `intentGateHint` (that marker suppresses the near-miss nudge). Presence of this token on the PR is the once-key per (PR, parent confirm). The comment never removes `needs-reporter-review`; only a token on the PR thread (or a hand label removal) does. `reworkFrom` is the OPEN-TOKEN a rework worker stamps on the comment it posts after acting on a reporter's CORRECTION of an intent-gated PR (issue #442), rendered as `<!-- shipflow:rework-from id=<comment-id> -->` — the `id=` attribute convention mirrors `precedentApplied`'s `pid=`. The CLI's `reporterCorrectionOn` reads the id back so suppression is EXACT (that comment has been answered) rather than timestamp-ordered, and counts the markers to enforce the rework ceiling; the server needs no accessor because `markerPrefix` already makes any comment carrying it machinery. It is the anti-self-loop backstop: without it a loop comment on a gated PR reads as a fresh reporter correction and the loop reworks in response to itself. `escalateOnce` is the OPEN-TOKEN the CLI stamps INSIDE the escalation banner when `issue escalate --for-pr <n> --once-reason <r>` is given, rendered as `<!-- shipflow:escalate-once pr=<n> reason=<r> -->` — the `pr=`/`reason=` attribute convention mirrors `precedentContext`'s `cat=`/`q=`. It is the PERMANENT once-key for `inbox`'s `escalateOnce` row (issue #488): the key USED to be the parent issue's live `needs-human` label, but the server's UnblockNeedsHuman removes that label on any non-bot, non-machinery comment BY DESIGN, so the only once-key was erased the moment a human replied and the row re-escalated every tick forever. A comment marker cannot be erased by a reply, and unlike a label it CARRIES THE REASON — so the invariant it enforces is `at most one escalation per (PR, reason), EVER`: a new reason on the same PR earns exactly one more, and the PR is capped at one escalation per `ESCALATE_ONCE_REASONS` entry, forever. The CLI reads it back from the PARENT issue's comments under THREE filters, ALL required, because each of the first two was measured insufficient on its own: (1) only comments the CLI's own account authored (`viewerDidAuthor`); (2) only ANCHORED — alone on its line, starting at COLUMN 0, no leading whitespace — because a quoted marker is a claim, not evidence; those two are the intent-gate audit record's rule (#411). (3) only from comments that ARE an escalation banner (`isEscalationBanner`, the same `escalationBannerHeading` prefix `findLatestEscalationComment` selects on) — added in PR #489 round 4. Filters 1+2 alone accepted an anchored marker from ANY CLI-authored comment on the parent, and the CLI writes many comments that are not banners: `issue wait --reason <text>` posts one on that very issue with LLM-composed text interpolated raw, on the path loop-mode.md mandates. That reason forged a permanent key and silently spent the one escalation the (PR, reason) pair ever earns — issue #488's exact harm through the adjacent door. Scoping the READ was chosen over neutralizing yet another writer: rounds 2 and 3 each hardened one side of this boundary and left the other open, whereas a key that counts ONLY where the single writer of a key (`formatEscalationBody`) puts one means adding a new CLI comment can never create a new forgery surface. The harvester `extractEscalateOnceMarkers` is scoped by the same predicate one hop earlier, so an unscoped harvest cannot LAUNDER a forged key out of a non-banner comment and into a banner via the `--update` carry-forward. Neutralization below stays defence in depth, not the wall. The anchor tolerated leading indentation until PR #489 round 3; that tolerance bought nothing (the renderer always emits a marker at column 0) and cost a forgery route, since four leading spaces is exactly how markdown spells a code block. Trailing whitespace and CRLF ARE tolerated — opposite polarity: a real key that fails to match reads as never-filed and re-opens the storm, and trailing space cannot smuggle a marker in. NEUTRALIZATION (the other half, PR #489 round 3): every banner is a comment the CLI's OWN account authors, so ANY free-form string folded into one is a forgery vector — an own-line marker in it reads back as a filed key and permanently suppresses an escalation a human is waiting on. So EVERY operator- or server-supplied string reaching a banner has its `<!-- shipflow:` tokens escaped to `&lt;!-- shipflow:` (readable, unmatchable): the free-text `--reason`, `--owner`, and the echoed precedent `answer`/`author`/`sourceUrl`/`category`/`fingerprint`/`id`. Round 2 neutralized the precedent answer ALONE and left `--reason` beside it raw; that asymmetry was itself the defect, so the rule is positional now — nothing free-form reaches a banner un-neutralized. The escaped replacement is DERIVED from `markerPrefix` (only the leading `<` is escaped), never a hand-written twin, so the two halves cannot drift. Whitespace collapsing runs BEFORE escaping (PR #489 round 4): the other order left a token already split across a line break unmatched, then REBUILT it into a live one — inert only because every call site happens to prefix the field, a positional accident rather than a property of the neutralizer. The two `PrecedentMatch` numerics folded into a banner (`sourceIssue`, `reuseCount`) are coerced with `Number()` at the render site: that response is an unchecked cast over server JSON, so `number` is a compile-time claim, not a fact about the bytes. Single-line fields additionally have newlines collapsed, or a value could BREAK OUT of the line the renderer composed for it and land a marker at column 0 anyway (`pid=`/`cat=` are interpolated into a marker line themselves). The RAW reason is still what `precedentContext` encodes — the server fingerprints that text — so the two must not be conflated. WRITE SIDE: `issue escalate --update` REPLACES a banner body in place, and `findLatestEscalationComment` matches ANY CLI-authored comment opening with the banner heading — which the escalate-once banner is — so the CLI carries every anchored marker on the edited body FORWARD (`preserveEscalateOnceMarkers`). Without that, an ordinary UNKEYED re-escalation of the same parent (the path the escalation contract MANDATES: `Shrink, don't stack — one live escalation per issue`) erased the key and handed that (PR, reason) back its per-tick storm forever. Related: a keyed escalation SKIPS the precedent lookup entirely. The reason it must never auto-apply is that the server's undo retires the precedent but cannot un-write a permanent marker, so an undone auto-application would park the row forever with its promised fresh escalation never arriving. PR #489 round 2 achieved that by DEMOTING the `apply` verdict after the call; round 3 moved it before, because `precedents/match` increments the reuse count and writes an `Applied` event BEFORE it returns — so demoting downstream still left the server having booked a reuse that never happened, advancing take-rate metrics and pushing the precedent toward premature re-confirmation. Not asking is the only way not to be counted. Consequence: a keyed escalation shows no `Precedent on file` suggestion; restoring that needs a non-mutating surface-only match on the SERVER. Do NOT key this off `escalationOutstanding`/`findLatestEscalationComment`: those ask whether an escalation is OUTSTANDING (issue #486), the opposite polarity of whether one was EVER FILED, and sharing a helper between the two reintroduces this bug. The server needs no accessor — `markerPrefix` already makes any comment carrying it machinery. Only the literals are single-sourced — each consumer still owns its own matching semantics. `escalationUpdated` is the OPEN-TOKEN `issue escalate --update` stamps inside the banner, rendered `<!-- shipflow:escalation-updated at=<rfc3339> -->`. The numbered-door cutoff reads that `at=` when present and parseable; otherwise `created_at`. Never `updated_at` (issue #1199 T4): a hand-edit after an answer must not re-open the door, and a real `--update` writes a fresh stamp so the new ask starts then. A legacy unstamped `--update` does not reset (fail-stuck); `confirmed` or a new banner still work. A collaborator forging `at=` is a write-access override, same as removing the label. `judge`/`judgeEnd` (issue #969) bracket the loop-maintained JUDGE BLOCK at the TOP of an issue body — the four lines a human reads to decide (state · PR/blocker · enumerated replies · impact), rendered as `<!-- shipflow:judge state=<s> since=<iso> -->…<!-- shipflow:judge-end -->` and upserted in place by `issue judge <n>` at every state change so the thread never has to be scrolled to learn where the issue stands. `judge` is an OPEN token (attributes follow); `judgeEnd` is the literal closer. Body-resident, so `commentIsLoopMachinery` never sees it. `intake` stamps the ONE live intake/assumptions comment per issue that `issue brief <n>` edits in place (superseded text folds into a History details block) — the same one-live-comment rule the \uD83D\uDEA7 banner follows via `--update`. `by` (issue #980) is the OPEN-TOKEN provenance stamp every ShipFlow-written comment carries, rendered `<!-- shipflow:by surface=<server|cli|chatbot> -->` and appended, together with the visible `provenanceFooter` (`<sub>\uD83E\uDD16 ShipFlow</sub>`), at the write choke points (server GitHubHelper.AddComment / UpdateIssueComment / ReplyToReviewComment / CreatePRReview, CLI ghIssueComment / ghUpdateIssueComment / ghCreateReview; the chatbot relay stamps its own `surface=chatbot` one hop earlier) ONLY when the body carries no `markerPrefix` token yet — so every present and future writer is machinery by construction, not by audit, and an already-marked body comes out byte-identical. It exists because a token-mode tenant acts as a human member's own account: authorship cannot tell ShipFlow from the operator, so `commentIsLoopMachinery` (which already keys on `markerPrefix`) and the CLI's shape-based reply finders are the only discriminators, and an unmarked writer would read as a human and could clear a gate. `provenanceFooter` is the human-visible half; it lives inside `<sub>` and never on its own line, so the anchored-marker readers (escalate-once, intent-gate-cleared) ignore it. A reply a human types in GitHub's comment box never carries either. `intakeTrusted` is the OPEN token on the attestation the server posts right after it files a chat-reported issue on behalf of a reporter whose LINKED GitHub login holds write, maintain or admin on the target repo, rendered `<!-- shipflow:intake-trusted reporter=<login> permission=<level> -->`. A chat-filed issue is authored by the App, so GitHub reports its association as NONE and the CLI intake gate (#448) armed on every maintainer's own Slack report; the CLI now reads this record (anchored, App-authored only — the same author rule as the intake-gate audit) BEFORE arming and skips the gate. It never clears an already-armed gate: that stays a removal event plus audit.",
      triaged: "<!-- shipflow:triaged -->",
      loop: "<!-- shipflow:loop -->",
      loopReview: "<!-- shipflow:loop-review -->",
      loopReviewed: "<!-- shipflow:loop-reviewed",
      interpretationNote: "<!-- shipflow:interpretation -->",
      markerPrefix: "<!-- shipflow:",
      intentGateCleared: "<!-- shipflow:intent-gate-cleared",
      escalationBannerEmoji: "\uD83D\uDEA7",
      escalationBannerHeading: "\uD83D\uDEA7 **Needs a human**",
      verificationManifestHeading: "Verification manifest",
      verificationComment: "<!-- shipflow:verification -->",
      precedentContext: "<!-- shipflow:precedent-context",
      precedentApplied: "<!-- shipflow:precedent-applied",
      intentGateHint: "<!-- shipflow:intent-gate-hint -->",
      intakeGateCleared: "<!-- shipflow:intake-gate-cleared",
      intakeGateHint: "<!-- shipflow:intake-gate-hint -->",
      intakeTrusted: "<!-- shipflow:intake-trusted",
      intentGateParentConfirm: "<!-- shipflow:intent-gate-parent-confirm",
      reworkFrom: "<!-- shipflow:rework-from",
      escalateOnce: "<!-- shipflow:escalate-once",
      escalationUpdated: "<!-- shipflow:escalation-updated",
      approvedHead: "<!-- shipflow:approved-head",
      judge: "<!-- shipflow:judge",
      judgeEnd: "<!-- shipflow:judge-end -->",
      intake: "<!-- shipflow:intake -->",
      by: "<!-- shipflow:by",
      provenanceFooter: "\uD83E\uDD16 ShipFlow",
      loopClose: "<!-- shipflow:loop-close",
      loopCloseRecord: "<!-- shipflow:loop-close-record"
    },
    intentGate: {
      $comment: "The release rule for the #190 intent gate (`needs-reporter-review`), single-sourced so the server's matcher, the CLI's ping comment and the skill docs cannot drift (issue #411 — the doc promised a rule the code did not implement). POLARITY: the label is a merge blocker held until a human CONFIRMS, so this is an AUTHORIZATION control, not a sentiment classifier. THE RULE: the quote-stripped body must reduce to EXACTLY ONE meaningful line — blank lines and pure-decoration lines (a `---` rule) are scaffolding, but a fenced block and everything in it COUNT as content — and that line, with leading/trailing markdown decoration and punctuation trimmed, must EQUAL one of `confirmationTokens` (case-insensitive, emoji skin-tone/variation modifiers normalised away). Nothing else clears the gate: the token is the WHOLE reply, or it does not confirm. WHY THE WHOLE BODY (PR #441, third review pass): whole-line equality judged `block[0]` and ignored everything after it, so a bare token on line 1 confirmed whatever followed. Measured through the real handler, all of `Confirmed`+`But scope it to the CLI only`, `\uD83D\uDC4D`+`not this implementation though`, `yes`+`Actually no, revert it`, `LGTM`+`hold the merge, this is wrong`, `confirmed`+`- but only the CLI half` CLEARED, and so did the blank-line forms `confirmed`+`Actually no, revert it` and `Yes`+`Actually no, revert it`. Every one is #411's exact harm: a merge on a reading the reporter had just narrowed. A SINGLE newline was enough, and that settles the scoping question — the rule ALREADY refuses extra words on the token's own line (`Confirmed — ship it` is armed), so accepting arbitrary text one newline later is incoherent: the same act, the same ambiguity, the opposite answer. Drawing the boundary at the line or at the paragraph only moves the hole down; this defect has now appeared at three granularities. Requiring the whole body is NOT the denylist the veto list was — it never inspects what follows, it refuses when anything follows. THE PRICE: `confirmed` plus a thank-you parks too. Accepted — commentary goes in a separate comment, costing one extra reply, never a wrong merge. A pasted fenced block counts as content here (unlike in the `N: answer` block parser, which skips fences whole so a fence's inner line can never be promoted to the judged line): `/confirm` over a fenced `no` was measured clearing, and a token with an attachment is not a token alone. WHY AN EXACT TOKEN AND NOT A GRAMMAR (PR #441, second review pass): the previous design matched an affirmative OPENING WORD and then vetoed a list of negations and contrastives found later in the paragraph. That is a denylist of known shapes guarding an unbounded set of free-form natural language — the exact anti-pattern this issue exists to close, re-earned inside its own fix. Negation-after-affirmative has no finite enumeration: `Confirmed the bug still repros`, `Yes, change the copy first` and `ok 1 - test passed` all survived a 27-word veto list, and each one FAILED OPEN — it merged a reading nobody confirmed. An exact token has the correct failure polarity for EVERY input, not merely for the inputs somebody remembered to enumerate: anything that is not the token leaves the gate armed, which one more reply fixes. Tokens must be unambiguous ALONE, as a whole line — that is what excludes `ok`, `sure`, `agreed`, `correct` and every bare imperative (`ship`, `merge`, `approve`, `proceed`), which read as consent or as an instruction depending on the sentence they open. The `N: answer` reply protocol also releases the gate, but it is held to the SAME stands-alone invariant as the token path (PR #441, fourth review pass): the decision block must BE the whole quote-stripped reply (no meaningful line outside it, a pasted fence included), EVERY line of that block must itself be a decision line, EVERY answer must be a `confirmationTokens` entry, and an escalation must actually be OUTSTANDING on the thread. OUTSTANDING (issue #486, owner option 1; issue #1177) means the NEWEST loop-authored \uD83D\uDEA7 banner is unanswered, not that a banner exists somewhere in history: banners are never deleted, so banner-present left a stale `1: yes` as a live door forever, and a later \uD83D\uDEA7 heading from an outside account (author_association NONE/CONTRIBUTOR) is not a banner. A banner is loop-authored when the author's Bot login, normalised (trailing `[bot]` stripped, case-folded), equals `auditAuthorSlug`, OR its `author_association` is OWNER/MEMBER/COLLABORATOR — the same PAT-mode branch the token door already uses. ALL of these must hold: the comment listing (id, author, author_association, created_at, updated_at) succeeded; a newest loop-authored CLI-heading banner exists; the delivery's labels still carry `needs-human`; the reply itself is in the listing and postdates the banner's answer cutoff; and no ANSWER exists at or after that cutoff. The cutoff is the stamp's `at=` RFC3339 when the banner body carries a parseable `escalationUpdated` marker (`<!-- shipflow:escalation-updated at=<rfc3339> -->`); otherwise `created_at`. Never `updated_at`: a hand-edit after an answer (issue #1199 T4) must not re-open the door, and a real `issue escalate --update` writes a fresh stamp so the new ask starts then. A legacy unstamped `--update` does not reset (fail-stuck); `confirmed` or a new banner still work. A collaborator forging `at=` is a write-access override, same as removing the label. An ANSWER is a non-bot comment whose quote-stripped body has no machinery shape, other than the triggering reply (matched by comment id), or a `Reply received` ack older than the triggering reply that is itself bot-authored or loop machinery. An outside User comment that only copies the Reply-received heading, with no bot type and no `<!-- shipflow:` marker, is a human comment, not an ack. The reply's own ack is excluded because the needs-human unblock runs first on the same delivery and has already posted it. A listing error or any unreadable field (zero id or time, empty author) means NOT outstanding: the door stays shut and the gate stays on. Both gates (`needs-reporter-review` and the intake gate `needs-reporter-approval`) use one shared server helper. Both positional checks are load-bearing and neither alone suffices — measured by ablation, the length test alone leaves `1: yes` + NEWLINE + `Actually no, revert it` clearing (same paragraph, so the counts match) and the per-line test alone leaves `1: yes` + BLANK LINE + `revert it` clearing (a later paragraph the block never reached). Reading the answers had fixed WHAT the block said but not WHERE it stopped, so this door stayed fail-OPEN at both granularities after the token path had closed both — and the escalation-outstanding guard does not mitigate it, because answering `N:` is exactly what a reporter does on an escalated thread — a content-agnostic `^\\\\d+:` match let `1: no, redo it` clear the blocker it was rejecting, and a pasted stack-trace line `10: undefined is not a function` do it by accident. FAIL-STUCK IS THE PRICE, and it is paid deliberately in two places, BOTH of which must state that the token is the whole reply or a reporter cannot discover it: `releaseHint` is the exact sentence the CLI puts on the PR when it APPLIES the label, and the server posts a one-time `intentGateHint` nudge naming the tokens whenever a human reply misses — including when the commenter's `author_association` is untrusted, which was the one branch that failed stuck in silence. Both render the token list FROM `confirmationTokens`, never from a hand-written copy, so neither can drift from the matcher — preserve that. Removing the label by hand stays the human override. Do NOT re-add a free-text grammar here to make it friendlier — narrowing the openers is safe, widening them is how this control dies. AUDIT AUTHOR (issue #537): `auditAuthorSlug` is the GitHub App slug that posts the `intentGateCleared` audit comment — the ONE bot identity the CLI's `isIntentGateAuditComment` trusts. It exists because the reader had to move to REST to see botness at all: `gh issue view --json comments` is GraphQL, where a Bot's `login` carries NO `[bot]` suffix and a GitHub App's `authorAssociation` is `NONE`, so the `[bot]`-suffix test the CLI shipped could never fire and the #411 clearance path was dead from the day it landed (measured on PR #489, gh 2.95.0). REST's `user.type == \"Bot\"` restores the signal — but botness ALONE is not identity: `gemini-code-assist[bot]` and `chatgpt-codex-connector[bot]` are also `type: Bot` and comment on these very PRs, so trusting any bot would trade a dead control for a forgeable one. The CLI therefore requires `user.type == \"Bot\"` AND the login, normalised (trailing `[bot]` stripped, case-folded), to EQUAL this slug. It is a ONE-ENTRY ALLOWLIST on purpose: this is an authorization predicate on a merge gate, and the failure mode of a wrong entry must be fail-STUCK (one more reporter reply, or a hand removal of the label — the standing human override), never fail-OPEN. A self-hosted deployment that installs the App under a different slug edits THIS key — never a literal in the CLI, and never by widening the rule to \"any bot\". The `[bot]` suffix is stripped rather than required because the two APIs disagree about it; the suffix is a rendering detail of REST, not an identity. A PAT-backed machine user has `type: \"User\"` and keeps clearing through the OWNER/MEMBER/COLLABORATOR association branch, which this key does not touch.",
      confirmationTokens: [
        "/confirm",
        "confirm",
        "confirmed",
        "approved",
        "yes",
        "lgtm",
        "sgtm",
        "ship it",
        "\uD83D\uDC4D",
        "+1"
      ],
      auditAuthorSlug: "renaissshipflow",
      releaseHint: "Reply with ONLY `confirmed` and nothing else (`/confirm`, `confirm`, `approved`, `yes`, `LGTM`, `sgtm`, `ship it`, `+1` and \uD83D\uDC4D also work). That one line must be the whole reply — extra words on it (`yes but …`), a second line, or a following paragraph are each read as a correction and leave this gate ON, by design. Send any commentary as a separate comment."
    },
    readability: {
      $comment: "Deterministic message-readability cap shared across GitHub surfaces: any single line that renders UNFOLDED over this many words is dense prose, not a scannable point — its detail belongs in a folded section. Enforced at runtime only by the CLI's ACTION_LINE_WORD_LIMIT (the loop's escalation lint refuses a longer Action-needed line). The server's workflow.OverCapLines (VisibleLineWordCap) does not change what it posts: its tests run it over the PR review, triage, merge and verification templates, so a template that renders a longer unfolded line fails CI. ~20-word sentences plus room for a code reference.",
      visibleLineWordCap: 30
    },
    bodyRules: {
      $comment: "Picture and business-flow rules for every issue and PR body ShipFlow writes (issues #1491, #1493). One definition, three readers: the CLI's message-lint.ts (issueVisualGap, checkBusinessFlow; `issue create` / `pr create --lint=strict` refuse a body that breaks them), the server's internal/bodyrules (every server-generated issue and PR body is tested against it), and skills/shipflow/references/message-style.md § Business flow and § Issue-body ladder element 3. contracts/body-rules-vectors.json pins the behaviour; both sides run it. minWordsForVisual: an issue body over this many visible words needs a table, mermaid block or image. businessFlowHeading: the visible heading or bold label that opens the section. businessFlowOneLiners: the leads that may replace the steps when followed by a reason, e.g. `no change — CI only`, or for a machine-filed finding whose user impact is not known yet, `not assessed — <why>`.",
      minWordsForVisual: 120,
      businessFlowHeading: "Business flow",
      businessFlowOneLiners: ["no change", "no business change", "no business flow change", "unchanged", "none", "n/a", "not assessed"]
    },
    prLinks: {
      $comment: "How a PR body names the issue it is the work for. The PR command (`pr create --lint=strict`) ends the body with a footer line that starts with footerPrefix, e.g. `ShipFlow · <project> · Closes #N` (issue #1476). Readers: the server's internal/prlinks (PR review spec, merge notices, preview pings, reporter review) and the CLI's pr-state.ts linkedIssueRef (review packet). Rule: the footer's reference wins; otherwise the first `closes/fixes/resolves #N` or `Part of #N` in the body, keyword on a word boundary. contracts/pr-link-vectors.json pins it; both sides run it.",
      footerPrefix: "ShipFlow · "
    },
    packetMarkers: {
      $comment: "Packet/triage markers the loop-reviewer blocking + neutral tables restate (issue #762). `cli` is today's emitter from packet.ts / project.ts (REVIEW_THREADS_UNAVAILABLE_MARKER, specUnavailableMarker, featureMapSkippedWarning, TRIAGE_UNAVAILABLE_MARKER, featureMapNotApplicableNote, specNotReadableIssueNote, plus the inline missing-brief line), placeholders #N / <repo> / … — no new wording, emitters stay byte-identical this slice. `cell` is today's skill-doc table cell (elided where the table already elided). Drift: scripts/check-degradation-markers.mjs binds contract.cell == fragment == consumer docs, and the CLI functions to contract.cli.",
      blocking: {
        reviewThreadsUnavailable: {
          cli: "⚠️ review threads UNAVAILABLE — unresolved count NOT determined",
          cell: "⚠️ review threads UNAVAILABLE — unresolved count NOT determined"
        },
        specUnavailable: {
          cli: "⚠️ **Brief NOT loaded — issue #N could not be read.** The brief is UNAVAILABLE, not absent: do NOT judge this PR without it, and do NOT hold the missing brief against the author. Re-run the packet, or read the issue directly.",
          cell: "⚠️ Brief NOT loaded — issue #N could not be read"
        },
        featureMapSkipped: {
          cli: "⚠️ WARNING shipflow-api feature map unavailable — per-feature evidence coverage NOT checked; packet omits the coverage lines: …",
          cell: "⚠️ WARNING shipflow-api feature map unavailable … NOT checked"
        },
        triageUnavailable: {
          cli: "⚠️ triage unavailable — ShipFlow context and relatedFiles NOT loaded",
          cell: "⚠️ triage unavailable — ShipFlow context and relatedFiles NOT loaded"
        }
      },
      neutral: {
        featureMapNotApplicable: {
          cli: "NOTE per-feature evidence coverage not applicable — no ShipFlow feature map covers <repo> (cross-repo --repo target); the coverage lines are omitted by design, not by failure.",
          cell: "NOTE per-feature evidence coverage not applicable — no ShipFlow feature map covers <repo> (cross-repo --repo target)"
        },
        specNotReadable: {
          cli: "NOTE #N is not a readable issue in <repo> — no acceptance brief to load; GitHub answered about it, so nothing went dark (the link is stale or names a PR).",
          cell: "NOTE #N is not a readable issue in <repo> — no acceptance brief to load"
        },
        missingBrief: {
          cli: "⚠️ **No linked issue/brief found.** Do NOT infer the spec from the diff — reviewing against a self-derived spec is a known silent failure. Flag the missing brief in your verdict.",
          cell: "⚠️ **No linked issue/brief found.**"
        }
      }
    }
  };
});

// src/pr-state.ts
function escalationReasonsOwed(cl) {
  return ESCALATE_ONCE_REASONS.filter((r) => cl.reasons.includes(r));
}
function classifyCheck(c) {
  const concl = (c.conclusion ?? "").toUpperCase();
  const status = (c.status ?? "").toUpperCase();
  const state = (c.state ?? "").toUpperCase();
  if (FAILING.has(concl) || FAILING.has(state))
    return "failing";
  if (status && status !== "COMPLETED" || PENDING.has(state))
    return "pending";
  if (concl === "SUCCESS" || state === "SUCCESS")
    return "passing";
  if (NO_VERDICT.has(concl))
    return "none";
  return "pending";
}
function ciStateOf(checks) {
  if (!checks || checks.length === 0)
    return "none";
  let failing = false;
  let pending = false;
  let passing = false;
  for (const c of checks) {
    const one = classifyCheck(c);
    if (one === "failing")
      failing = true;
    else if (one === "pending")
      pending = true;
    else if (one === "passing")
      passing = true;
  }
  if (failing)
    return "failing";
  if (pending)
    return "pending";
  if (passing)
    return "passing";
  return "none";
}
function foldLogin(s) {
  return s.trim().toLowerCase();
}
function prAttentionReasons(pr, me) {
  const reasons = [];
  if (pr.reviewDecision === "CHANGES_REQUESTED")
    reasons.push("changes_requested");
  const failing = (pr.statusCheckRollup ?? []).some((c) => FAILING.has((c.conclusion ?? "").toUpperCase()) || FAILING.has((c.state ?? "").toUpperCase()));
  if (failing)
    reasons.push("ci_failing");
  const fromOthers = (a) => !!a.author && foldLogin(a.author.login) !== foldLogin(me);
  const reviewFeedback = (pr.reviews ?? []).filter((r) => fromOthers(r) && (r.state === "CHANGES_REQUESTED" || r.state === "COMMENTED"));
  const otherComments = (pr.comments ?? []).filter(fromOthers);
  if (reviewFeedback.length || otherComments.length)
    reasons.push("review_comments");
  return reasons;
}
function issueNeedsReply(comments, me) {
  if (!comments?.length)
    return null;
  const last = comments[comments.length - 1];
  return last.author && foldLogin(last.author.login) !== foldLogin(me) ? last : null;
}
function hasApprovalLabel(pr) {
  return (pr.labels ?? []).some((l) => APPROVAL_LABELS.has(l.name.trim().toLowerCase()));
}
function commitSha(value) {
  if (typeof value !== "string")
    return null;
  const s = value.trim().toLowerCase();
  return /^[0-9a-f]{40}$/.test(s) ? s : null;
}
function renderApprovedHeadMarker(sha) {
  const bound = commitSha(sha);
  return `${APPROVED_HEAD_MARKER} sha=${bound ?? sha.trim().toLowerCase()} -->`;
}
function approvedHeadSha(comments) {
  if (!comments?.length)
    return null;
  let found = null;
  for (const c of comments) {
    if (!TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase()))
      continue;
    for (const line of stripQuotedLines(c.body).split(`
`)) {
      const raw = line.replace(/\r$/, "");
      if (raw !== raw.trimStart())
        continue;
      const m = APPROVED_HEAD_LINE.exec(raw.trimEnd());
      if (!m)
        continue;
      const sha = commitSha(m[1]);
      if (sha)
        found = sha;
    }
  }
  return found;
}
function isApproved(pr, headSha, humanApproversAtHead) {
  if (pr.reviewDecision === "APPROVED")
    return true;
  if (humanApproversAtHead && humanApproversAtHead.length > 0)
    return true;
  if (!hasApprovalLabel(pr))
    return false;
  const bound = approvedHeadSha(pr.comments);
  const current = commitSha(headSha !== undefined ? headSha : pr.headRefOid);
  return bound !== null && current !== null && bound === current;
}
function hoursSince(iso, nowMs = Date.now()) {
  if (!iso)
    return 0;
  const t = Date.parse(iso);
  if (Number.isNaN(t))
    return 0;
  return Math.max(0, (nowMs - t) / 3600000);
}
function commentArmsGate(c) {
  const b = stripQuotedLines(c.body);
  return b.includes(INTENT_GATE_NOTICE_HEADLINE) || b.includes(REWORK_FROM_MARKER);
}
function gateOpenedAt(pr, restClearedAt) {
  const comments = pr.comments ?? [];
  let clearedMs = -Infinity;
  let clearedIso;
  for (const c of comments) {
    if (!isIntentGateAuditComment({
      body: c.body,
      authorLogin: c.author?.login,
      authorAssociation: c.authorAssociation
    }))
      continue;
    const t = commentTs(c.createdAt);
    if (!Number.isFinite(t) || t <= clearedMs)
      continue;
    clearedMs = t;
    clearedIso = c.createdAt;
  }
  const restMs = commentTs(restClearedAt);
  if (Number.isFinite(restMs) && restMs > clearedMs) {
    clearedMs = restMs;
    clearedIso = restClearedAt;
  }
  let armedMs = -Infinity;
  let armedIso;
  for (const c of comments) {
    if (!commentIsMachinery(c) || !commentArmsGate(c))
      continue;
    const t = commentTs(c.createdAt);
    if (!Number.isFinite(t) || t <= clearedMs || t <= armedMs)
      continue;
    armedMs = t;
    armedIso = c.createdAt;
  }
  return armedIso ?? clearedIso ?? pr.createdAt;
}
function loopReviewable(pr) {
  if (pr.isDraft)
    return false;
  return linkedIssueNumbers(pr).length > 0;
}
function parseLoopReviewedMarker(body) {
  const m = /<!--\s*shipflow:loop-reviewed\s+head:([0-9a-fA-F]{7,40})\s+patch:([0-9a-f]{16,64})\s*-->/.exec(body ?? "");
  return m ? { head: m[1], patch: m[2] } : null;
}
function loopReviewedSameHead(pr, headSha) {
  const want = commitSha(headSha);
  if (!want)
    return false;
  const bodies = [];
  for (const c of pr.comments ?? [])
    if (c.body)
      bodies.push(c.body);
  for (const r of pr.reviews ?? [])
    if (r.body)
      bodies.push(r.body);
  for (const body of bodies) {
    const seen = parseLoopReviewedMarker(body);
    if (seen && commitSha(seen.head) === want)
      return true;
  }
  return false;
}
function loopReviewedHead(pr, me, lastHeadAt, opts) {
  const mine = (pr.reviews ?? []).filter((r) => !!r.author && foldLogin(r.author.login) === foldLogin(me));
  if (mine.length === 0) {
    return !!opts?.headSha && loopReviewedSameHead(pr, opts.headSha);
  }
  const headMs = Date.parse(lastHeadAt ?? "");
  if (lastHeadAt == null || Number.isNaN(headMs))
    return true;
  if (mine.some((r) => {
    const submitted = Date.parse(r.submittedAt ?? "");
    return !Number.isNaN(submitted) && submitted >= headMs;
  }))
    return true;
  return !!opts?.headSha && loopReviewedSameHead(pr, opts.headSha);
}
function normalizeReviewVerdict(raw) {
  const s = String(raw ?? "").trim().toLowerCase();
  if (s === "approve" || s === "approved")
    return "approve";
  if (s === "request_changes" || s === "changes_requested" || s === "needs_changes")
    return "request_changes";
  if (s === "comment" || s === "commented")
    return "comment";
  return null;
}
function extractFurtherFindingDetails(body) {
  const details = new Map;
  const sectionIdx = body.indexOf("Further findings");
  if (sectionIdx === -1)
    return details;
  const tail = body.slice(sectionIdx);
  const endIdx = tail.indexOf("</details>");
  const block = endIdx === -1 ? tail : tail.slice(0, endIdx);
  const lines = block.split(`
`);
  let currentKey = null;
  let currentParts = [];
  const flush = () => {
    if (currentKey && currentParts.length > 0) {
      details.set(currentKey, currentParts.join(" | "));
    }
    currentKey = null;
    currentParts = [];
  };
  for (const line of lines) {
    const item = line.match(/^-\s+`([^`]+)`\s+[—-]\s+(.+?)(?:\s+\[(?:critical|high|medium|low)\])?\s*$/);
    if (item) {
      flush();
      const rawPath = item[1].replace(/:\d+(?:-\d+)?$/, "").trim().toLowerCase();
      const rawIssue = item[2].trim().toLowerCase();
      currentKey = `${rawPath}|${rawIssue}`;
      continue;
    }
    if (currentKey && /^\s+-\s+(?:before\s*→\s*after|why|fix):/i.test(line)) {
      currentParts.push(line.trim().replace(/^-\s+/, ""));
    }
  }
  flush();
  return details;
}
function parseShipFlowReviewForHead(pr, headSha, trustedSlug) {
  const targetHead = commitSha(headSha ?? pr.headRefOid);
  if (!targetHead)
    return null;
  const trusted = (typeof trustedSlug === "string" ? normalizeBotLogin(trustedSlug) : "") || INTENT_GATE_AUDIT_AUTHOR_SLUG;
  if (!trusted)
    return null;
  const reviews = pr.reviews ?? [];
  let matched = null;
  for (const r of reviews) {
    const authorLogin = r.author?.login ?? "";
    if (!authorLogin || normalizeBotLogin(authorLogin) !== trusted)
      continue;
    const rawBody = r.body ?? "";
    const body = stripQuotedLines(rawBody);
    const headMatches = [...body.matchAll(SF_PR_REVIEW_HEAD_RE)];
    if (headMatches.length === 0)
      continue;
    const lastHead = headMatches[headMatches.length - 1];
    const markerHead = lastHead[1].toLowerCase();
    if (!targetHead.startsWith(markerHead))
      continue;
    let verdict = null;
    let summary = "";
    const bodyOnlyFindings = [];
    const detailMap = extractFurtherFindingDetails(rawBody);
    const stateMatches = [...body.matchAll(SF_PR_REVIEW_STATE_RE)];
    if (stateMatches.length > 0) {
      const encoded = stateMatches[stateMatches.length - 1][1];
      try {
        const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
        if (parsed && parsed.v === 1) {
          verdict = normalizeReviewVerdict(parsed.verdict);
          if (typeof parsed.summary === "string")
            summary = parsed.summary.trim();
          if (Array.isArray(parsed.body_only)) {
            for (const entry of parsed.body_only) {
              if (!entry || typeof entry !== "object")
                continue;
              const p = typeof entry.path === "string" ? entry.path.trim() : "";
              const issue = typeof entry.issue === "string" ? entry.issue.trim() : "";
              if (!issue)
                continue;
              const detail = detailMap.get(`${p.toLowerCase()}|${issue.toLowerCase()}`);
              bodyOnlyFindings.push(detail ? { path: p, issue, detail } : { path: p, issue });
            }
          }
        }
      } catch {}
    }
    if (!verdict) {
      if (r.state === "CHANGES_REQUESTED" || /alt="NEEDS CHANGES\b/.test(body)) {
        verdict = "request_changes";
      } else if (r.state === "APPROVED" || /alt="APPROVED\b/.test(body)) {
        verdict = "approve";
      } else {
        verdict = "comment";
      }
    }
    matched = {
      headSha: targetHead,
      ...lastHead[2] ? { patchDigest: lastHead[2] } : {},
      author: authorLogin,
      submittedAt: r.submittedAt ?? "",
      verdict,
      summary,
      bodyOnlyFindings,
      requestsChanges: verdict === "request_changes"
    };
  }
  return matched;
}
function loopReviewChangeRequestCount(pr) {
  const marker = SHIPFLOW_CONTRACT.markers.loopReview;
  const needle = "needs changes";
  let n = 0;
  for (const c of pr.comments ?? []) {
    const body = stripQuotedLines(c.body);
    if (body.includes(marker) && body.toLowerCase().includes(needle))
      n++;
  }
  for (const r of pr.reviews ?? []) {
    const body = stripQuotedLines(r.body);
    if (body.includes(marker) && body.toLowerCase().includes(needle))
      n++;
  }
  return n;
}
function classifyPR(pr, me, opts = {}) {
  let reasons = prAttentionReasons(pr, me);
  const shipflowReview = parseShipFlowReviewForHead(pr, opts.headSha ?? pr.headRefOid, opts.trustedAppSlug);
  if (opts.unresolvedThreads === 0) {
    reasons = reasons.filter((r) => r !== "review_comments");
  } else if (opts.unresolvedThreads !== undefined && !reasons.includes("review_comments")) {
    reasons = [...reasons, "review_comments"];
  }
  const ciState = ciStateOf(pr.statusCheckRollup);
  const approved = isApproved(pr, opts.headSha, opts.humanApproversAtHead);
  const ageHours = hoursSince(pr.updatedAt, opts.nowMs);
  const staleHours = opts.staleHours ?? 48;
  const conflicting = (pr.mergeable ?? "").toUpperCase() === "CONFLICTING";
  let state;
  let gateAgeHours;
  if (opts.intentBlocked) {
    const correction = reporterCorrectionOn(pr);
    const spent = reworkAttemptsOn(pr).length;
    const ceiling = opts.maxReworks ?? DEFAULT_MAX_REWORKS;
    gateAgeHours = hoursSince(gateOpenedAt(pr, opts.gateClearedAt), opts.nowMs);
    if (correction && spent < ceiling) {
      state = "reporter_corrected";
      reasons = [...reasons, REPORTER_REVIEW_REASON, REPORTER_CORRECTION_REASON];
    } else {
      state = "awaiting_reporter";
      reasons = [...reasons, REPORTER_REVIEW_REASON];
      if (correction)
        reasons = [...reasons, REWORK_CEILING_REASON];
      else if (correctionTrailUnreadable(pr))
        reasons = [...reasons, CORRECTION_UNREADABLE_REASON];
      if (gateAgeHours >= staleHours)
        reasons = [...reasons, REPORTER_GATE_STALE_REASON];
    }
    if (conflicting && !reasons.includes("merge_conflict"))
      reasons = [...reasons, "merge_conflict"];
  } else if (conflicting) {
    state = "conflict";
    if (!reasons.includes("merge_conflict"))
      reasons = [...reasons, "merge_conflict"];
  } else if (ciState === "failing")
    state = "ci_failing";
  else if (pr.reviewDecision === "CHANGES_REQUESTED" || shipflowReview?.requestsChanges) {
    state = "changes_requested";
    if (!reasons.includes("changes_requested"))
      reasons = [...reasons, "changes_requested"];
  } else if (reasons.includes("review_comments"))
    state = "review_comments";
  else if (ciState === "pending")
    state = "ci_pending";
  else if (approved && opts.riskParked)
    state = "awaiting_human";
  else if (approved)
    state = "approved_ready";
  else if (loopReviewable(pr) && !loopReviewedHead(pr, me, opts.lastHeadAt, { headSha: opts.headSha ?? pr.headRefOid }))
    state = "needs_review";
  else if (ageHours >= staleHours)
    state = "stale";
  else
    state = "awaiting_review";
  const reviewRoundCeiling = opts.maxReworks ?? DEFAULT_MAX_REWORKS;
  if ((state === "review_comments" || state === "changes_requested") && loopReviewChangeRequestCount(pr) >= reviewRoundCeiling) {
    if (!reasons.includes(REVIEW_ROUND_CEILING_REASON)) {
      reasons = [...reasons, REVIEW_ROUND_CEILING_REASON];
    }
  }
  const needsAction = state !== "ci_pending" && state !== "awaiting_reporter" && state !== "awaiting_review" && state !== "awaiting_human" && !reasons.includes(REVIEW_ROUND_CEILING_REASON);
  if (needsAction && reasons.length === 0)
    reasons = [state];
  return {
    number: pr.number,
    state,
    ciState,
    approved,
    ageHours,
    reasons,
    needsAction,
    ...gateAgeHours === undefined ? {} : { gateAgeHours }
  };
}
function reviewedBeforeMerge(pr, mergedAt) {
  const mergeMs = Date.parse(mergedAt);
  if (Number.isNaN(mergeMs))
    return false;
  const mergedHead = commitSha(pr.headRefOid);
  if (mergedHead) {
    for (const c of pr.comments ?? []) {
      const t = Date.parse(c.createdAt);
      if (Number.isNaN(t) || t > mergeMs)
        continue;
      if (approvedHeadSha([c]) === mergedHead)
        return true;
    }
  }
  for (const r of pr.reviews ?? []) {
    if ((r.state ?? "").toUpperCase() !== "APPROVED")
      continue;
    const t = Date.parse(r.submittedAt ?? "");
    if (!Number.isNaN(t) && t <= mergeMs)
      return true;
  }
  const marker = SHIPFLOW_CONTRACT.markers.loopReview;
  for (const c of pr.comments ?? []) {
    if (!TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase()))
      continue;
    const t = Date.parse(c.createdAt);
    if (Number.isNaN(t) || t > mergeMs)
      continue;
    if (stripQuotedLines(c.body).includes(marker))
      return true;
  }
  for (const r of pr.reviews ?? []) {
    const t = Date.parse(r.submittedAt ?? "");
    if (Number.isNaN(t) || t > mergeMs)
      continue;
    if (stripQuotedLines(r.body).includes(marker))
      return true;
  }
  return false;
}
function selectMergedUnreviewed(merged, opts) {
  const nowMs = opts.nowMs ?? Date.now();
  return merged.filter((pr) => {
    const at = pr.mergedAt;
    if (!at)
      return false;
    if (Number.isNaN(Date.parse(at)))
      return false;
    if (hoursSince(at, nowMs) >= opts.staleHours)
      return false;
    return !reviewedBeforeMerge(pr, at);
  });
}
function classifyMergedUnreviewed(pr, opts = {}) {
  return {
    number: pr.number,
    state: "merged_unreviewed",
    ciState: ciStateOf(pr.statusCheckRollup),
    approved: false,
    ageHours: hoursSince(pr.mergedAt ?? undefined, opts.nowMs),
    reasons: [MERGED_UNREVIEWED_REASON],
    needsAction: false
  };
}
function intentGate(i) {
  const blocked = i.hasLabel || i.signal && !i.everCleared;
  const applyLabel = i.signal && !i.hasLabel && !i.everCleared;
  return { blocked, applyLabel };
}
function intentGateBlockedBy(i) {
  const label = i.hasLabel;
  const signal = i.signal && !i.everCleared;
  if (label && signal)
    return "both";
  if (label)
    return "label";
  if (signal)
    return "signal";
  return;
}
function lastMeaningfulLine(body) {
  const lines = body.split(`
`);
  for (let i = lines.length - 1;i >= 0; i--) {
    const t = lines[i].trim();
    if (t !== "")
      return t;
  }
  return "";
}
function intentGateAuditLineAnchored(body) {
  return INTENT_GATE_AUDIT_LINE.test(lastMeaningfulLine(body));
}
function normalizeBotLogin(login) {
  return (login ?? "").trim().toLowerCase().replace(/\[bot\]$/, "");
}
function isIntentGateAuditComment(c, trustedSlug) {
  if (!intentGateAuditLineAnchored(c.body))
    return false;
  const trusted = (typeof trustedSlug === "string" ? normalizeBotLogin(trustedSlug) : "") || INTENT_GATE_AUDIT_AUTHOR_SLUG;
  if (trusted !== "" && c.authorIsBot === true && normalizeBotLogin(c.authorLogin) === trusted)
    return true;
  return TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase());
}
function intakeGateAuditLineAnchored(body) {
  return INTAKE_GATE_AUDIT_LINE.test(lastMeaningfulLine(body));
}
function isIntakeGateAuditComment(c, trustedSlug) {
  if (!intakeGateAuditLineAnchored(c.body))
    return false;
  const trusted = (typeof trustedSlug === "string" ? normalizeBotLogin(trustedSlug) : "") || INTENT_GATE_AUDIT_AUTHOR_SLUG;
  if (trusted !== "" && c.authorIsBot === true && normalizeBotLogin(c.authorLogin) === trusted)
    return true;
  return TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase());
}
function parseIntakeTrustedAttestation(c, trustedSlug) {
  const m = INTAKE_TRUSTED_LINE.exec(lastMeaningfulLine(c.body));
  if (!m)
    return null;
  const trusted = (typeof trustedSlug === "string" ? normalizeBotLogin(trustedSlug) : "") || INTENT_GATE_AUDIT_AUTHOR_SLUG;
  const byApp = trusted !== "" && c.authorIsBot === true && normalizeBotLogin(c.authorLogin) === trusted;
  const byTrusted = TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase());
  if (!byApp && !byTrusted)
    return null;
  return { reporter: m[1], permission: m[2] };
}
function intentGateEverCleared(e) {
  if (e.auditComments > 0)
    return true;
  return e.removals.some((r) => r.actorKnown && !r.actorIsBot);
}
function renderReworkFromMarker(commentId) {
  return `${REWORK_FROM_MARKER} id=${commentId} -->`;
}
function reworkAttemptsOn(pr) {
  const ids = [];
  const seen = new Set;
  for (const c of pr.comments ?? []) {
    if (!commentAuthorCouldBeLoop(c))
      continue;
    for (const m of stripQuotedLines(c.body).matchAll(REWORK_FROM_RE)) {
      if (seen.has(m[1]))
        continue;
      seen.add(m[1]);
      ids.push(m[1]);
    }
  }
  return ids;
}
function stripQuotedLines(body) {
  return (body ?? "").split(`
`).filter((l) => !l.trim().startsWith(">")).join(`
`);
}
function commentAuthorCouldBeLoop(c) {
  const login = (c.author?.login ?? "").trim();
  if (login.endsWith("[bot]"))
    return true;
  if (INTENT_GATE_AUDIT_AUTHOR_SLUG !== "" && normalizeBotLogin(login) === INTENT_GATE_AUDIT_AUTHOR_SLUG) {
    return true;
  }
  return TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase());
}
function commentIsMachinery(c) {
  return bodyIsMachinery(stripQuotedLines(c.body)) && commentAuthorCouldBeLoop(c);
}
function bodyIsMachinery(body) {
  const b = body.trim();
  return b.startsWith(SHIPFLOW_CONTRACT.markers.escalationBannerEmoji) || b.includes(SHIPFLOW_CONTRACT.markers.markerPrefix);
}
function normalizeTokenLine(line) {
  return line.replace(/[\u{FE0E}\u{FE0F}\u{1F3FB}-\u{1F3FF}]/gu, "").replace(/^[>\s*_`#\-–—•]+/, "").replace(/[\s*_`.!,;:]+$/, "").trim().toLowerCase();
}
function isWholeLineConfirmation(body) {
  const lines = stripQuotedLines(body).split(`
`).map((l) => l.trim()).filter((l) => l !== "" && !/^[-*_]{3,}$/.test(l));
  if (lines.length !== 1)
    return false;
  return CONFIRMATION_TOKENS.has(normalizeTokenLine(lines[0]));
}
function commentTs(iso) {
  const t = Date.parse(iso ?? "");
  return Number.isNaN(t) ? -Infinity : t;
}
function reporterCorrectionOn(pr) {
  return scanForCorrection(pr).candidates[0] ?? null;
}
function reporterCorrectionsOn(pr) {
  return scanForCorrection(pr).candidates;
}
function correctionTrailUnreadable(pr) {
  return scanForCorrection(pr).unreadable;
}
function correctionHorizon(comments) {
  const byId = new Map;
  for (const c of comments)
    if (c.id)
      byId.set(c.id, c);
  let horizon = -Infinity;
  for (const c of comments) {
    if (!commentIsMachinery(c))
      continue;
    const authored = stripQuotedLines(c.body);
    const named = [...authored.matchAll(REWORK_FROM_RE)].map((m) => m[1]);
    if (named.length > 0) {
      for (const id of named) {
        const answeredAt = commentTs(byId.get(id)?.createdAt);
        horizon = Math.max(horizon, Number.isFinite(answeredAt) ? answeredAt : commentTs(c.createdAt));
      }
    } else if (authored.includes(SHIPFLOW_CONTRACT.markers.reworkFrom)) {
      horizon = Math.max(horizon, commentTs(c.createdAt));
    }
  }
  return horizon;
}
function scanForCorrection(pr) {
  const comments = pr.comments ?? [];
  if (comments.length === 0)
    return { candidates: [], unreadable: false };
  const answered = new Set(reworkAttemptsOn(pr));
  const trailLegible = comments.some(commentIsMachinery);
  const horizon = correctionHorizon(comments);
  const eligible = [];
  for (const c of comments) {
    if (commentIsMachinery(c))
      continue;
    if (!TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase()))
      continue;
    if (c.id && answered.has(c.id))
      continue;
    if (stripQuotedLines(c.body).trim() === "")
      continue;
    if (isWholeLineConfirmation(c.body))
      continue;
    eligible.push(c);
  }
  if (!trailLegible)
    return { candidates: [], unreadable: eligible.length > 0 };
  const candidates = eligible.filter((c) => commentTs(c.createdAt) > horizon).sort((a, b) => commentTs(a.createdAt) - commentTs(b.createdAt));
  return { candidates: candidates.slice(0, MAX_CORRECTION_CANDIDATES), unreadable: false };
}
function reporterCorrectionRow(c) {
  const flat = (c.body ?? "").replace(/\s+/g, " ").trim();
  return {
    id: c.id ?? "",
    author: c.author?.login ?? "",
    at: c.createdAt ?? "",
    url: c.url ?? "",
    excerpt: flat.length > CORRECTION_EXCERPT_CHARS ? `${flat.slice(0, CORRECTION_EXCERPT_CHARS - 1)}…` : flat
  };
}
function issueLinkRefs(text) {
  const out = [];
  for (const m of (text ?? "").matchAll(ISSUE_LINK_RE)) {
    const n = parseInt(m[2], 10);
    if (n > 0)
      out.push({ number: n, closing: m[1].toLowerCase() !== "part of" });
  }
  return out;
}
function linkedIssueRef(body) {
  const footer = (body ?? "").split(`
`).find((l) => l.startsWith(SHIPFLOW_FOOTER_PREFIX));
  return issueLinkRefs(footer)[0] ?? issueLinkRefs(body)[0] ?? null;
}
function partOfIssueNumbers(body) {
  const out = [];
  for (const r of issueLinkRefs(body)) {
    if (!r.closing && !out.includes(r.number))
      out.push(r.number);
  }
  return out;
}
function linkedIssueNumbers(pr) {
  const out = (pr.closingIssuesReferences ?? []).map((i) => i.number);
  for (const n of partOfIssueNumbers(pr.body))
    if (!out.includes(n))
      out.push(n);
  return out;
}
function settleReviewLogin(r) {
  if (typeof r.author === "string")
    return r.author.trim();
  return (r.author?.login ?? "").trim();
}
function reviewSettle(input) {
  const settleMs = input.settleMs ?? REVIEW_SETTLE_MS;
  const headMs = Date.parse(input.lastHeadAt ?? "");
  if (input.lastHeadAt == null || Number.isNaN(headMs)) {
    return { settled: false, remainingMs: 0, reason: "unavailable" };
  }
  const remainingMs = Math.max(0, settleMs - (input.nowMs - headMs));
  if (input.nowMs - headMs >= settleMs)
    return { settled: true, remainingMs: 0 };
  const me = foldLogin(input.me);
  if (me !== "") {
    for (const r of input.reviews) {
      const login = settleReviewLogin(r);
      if (!login || foldLogin(login) === me)
        continue;
      const submitted = Date.parse(r.submittedAt ?? "");
      if (Number.isNaN(submitted) || submitted < headMs)
        continue;
      return { settled: true, remainingMs };
    }
  }
  return { settled: false, remainingMs, reason: "pending" };
}
function mergeDecision(pr, me, opts) {
  const cl = classifyPR(pr, me, {
    staleHours: opts.staleHours,
    nowMs: opts.nowMs,
    unresolvedThreads: opts.unresolvedThreads,
    intentBlocked: opts.intentBlocked,
    headSha: opts.headSha,
    trustedAppSlug: opts.trustedAppSlug
  });
  const shipflowReview = parseShipFlowReviewForHead(pr, opts.headSha ?? pr.headRefOid, opts.trustedAppSlug);
  const blockers = [];
  if (opts.policy === "manual")
    blockers.push("merge-policy is manual (human merge required)");
  if (cl.ciState === "failing")
    blockers.push("CI is failing");
  if (cl.ciState === "pending")
    blockers.push("CI still running");
  let unsatisfiable = false;
  if (opts.requireCi && cl.ciState === "none") {
    const rollup = pr.statusCheckRollup ?? [];
    const zeroChecks = rollup.length === 0;
    const zeroCheckAgeH = hoursSince(pr.createdAt, opts.nowMs);
    const noCiComing = pr.createdAt != null && zeroCheckAgeH >= NO_CI_GRACE_HOURS;
    if (opts.policy !== "manual" && noCiComing) {
      unsatisfiable = true;
      blockers.push(zeroChecks ? "require-ci is on but no CI has reported and none is coming — add a workflow that runs on PRs, or run: renaiss-shipflow config set require-ci false" : "require-ci is on but checks ran and validated nothing — fix path filters or configure a required/always-run check, or run: renaiss-shipflow config set require-ci false");
    } else {
      blockers.push("no CI checks to confirm (set require-ci=false to allow)");
    }
  }
  if (pr.reviewDecision === "CHANGES_REQUESTED" || shipflowReview?.requestsChanges)
    blockers.push("changes requested");
  if ((opts.unresolvedThreads ?? 0) > 0)
    blockers.push(`${opts.unresolvedThreads} unresolved review thread(s) — address + resolve them first`);
  if ((pr.mergeable ?? "").toUpperCase() === "CONFLICTING")
    blockers.push("merge conflict with base (run: pr sync <n>)");
  if (opts.behindBy === null) {
    if (opts.freshnessUnresolvable) {
      if (opts.policy !== "manual")
        unsatisfiable = true;
      blockers.push("base comparison impossible — the head ref does not resolve for compare (deleted branch/fork, or a cross-repo head with no owner); never merge on unknown freshness");
    } else {
      blockers.push("base comparison unavailable — never merge on unknown freshness; retry next tick");
    }
  } else if (opts.behindBy !== undefined && opts.behindBy > 0) {
    blockers.push(`behind base by ${opts.behindBy} commit(s) — rebase first (run: pr sync <n>) so CI re-runs on the rebased head`);
  }
  const approved = cl.approved || (opts.risk?.approvers.length ?? 0) > 0;
  if (opts.policy === "auto-on-green" && !approved) {
    blockers.push(hasApprovalLabel(pr) ? STALE_APPROVAL_BLOCKER : "not approved (needs a GitHub review approval or a shipflow-approved label)");
  }
  if (opts.policy === "auto-timeout" && !approved && cl.ageHours < opts.staleHours) {
    blockers.push(`awaiting approval or the ${opts.staleHours}h timeout (age ${Math.round(cl.ageHours)}h)`);
  }
  if (opts.risk?.blocker && opts.policy !== "manual")
    blockers.push(opts.risk.blocker);
  if (opts.intentBlocked) {
    blockers.push(opts.intentBlockedBy ? `${INTENT_BLOCKER} (${INTENT_BLOCKED_BY_DETAIL[opts.intentBlockedBy]})` : INTENT_BLOCKER);
  }
  if (opts.lastHeadAt !== undefined) {
    const settle = reviewSettle({
      lastHeadAt: opts.lastHeadAt,
      nowMs: opts.nowMs ?? Date.now(),
      reviews: [...pr.reviews ?? [], ...opts.settleReviews ?? []],
      me,
      settleMs: opts.settleMs
    });
    if (!settle.settled) {
      blockers.push(settle.reason === "unavailable" ? REVIEW_SETTLE_UNAVAILABLE : REVIEW_SETTLE_BLOCKER);
    }
  }
  return { policy: opts.policy, wouldMerge: blockers.length === 0, blockers, ...unsatisfiable ? { unsatisfiable: true } : {} };
}
function headTrust(pr) {
  if (pr.isCrossRepository !== false)
    return "fork-head";
  if (pr.associationLookupFailed)
    return "association-unknown";
  if (!TRUSTED_AUTHOR_ASSOCIATIONS.has((pr.authorAssociation ?? "").trim().toUpperCase()))
    return "untrusted-author";
  return null;
}
function foreignConflictedPRs(mine, all, me, opts = {}) {
  if (opts.enabled !== true)
    return [];
  const mineNums = new Set(mine.map((p) => p.number));
  return all.filter((p) => !mineNums.has(p.number) && !p.isDraft && (p.mergeable ?? "").toUpperCase() === "CONFLICTING" && foldLogin(p.author?.login ?? "") !== foldLogin(me)).map((pr) => {
    const distrust = headTrust(pr);
    return distrust ? { pr, trusted: false, distrust } : { pr, trusted: true };
  });
}
var FAILING, PENDING, NO_VERDICT, APPROVAL_LABELS, REPORTER_REVIEW_REASON, REPORTER_CORRECTION_REASON = "reporter_correction", REWORK_CEILING_REASON = "rework_ceiling", CORRECTION_UNREADABLE_REASON = "correction_unreadable", REPORTER_GATE_STALE_REASON = "reporter_gate_stale", MERGED_UNREVIEWED_REASON = "merged_unreviewed", REVIEW_ROUND_CEILING_REASON = "review_round_ceiling", ESCALATE_ONCE_REASONS, APPROVED_HEAD_MARKER, APPROVED_HEAD_LINE, STALE_APPROVAL_BLOCKER = "stale-approval", INTENT_GATE_NOTICE_HEADLINE = "⏸️ **Merge blocked — awaiting the reporter's confirmation**", LOOP_REVIEWED_MARKER, SF_PR_REVIEW_HEAD_RE, SF_PR_REVIEW_STATE_RE, INTENT_BLOCKER = "unconfirmed interpretation — needs reporter confirmation", INTENT_BLOCKED_BY_DETAIL, INTENT_GATE_OVERRIDE_DETAIL, INTENT_GATE_AUDIT_MARKER, INTENT_GATE_AUDIT_LINE, INTENT_GATE_AUDIT_AUTHOR_SLUG, INTAKE_GATE_AUDIT_MARKER, INTAKE_GATE_AUDIT_LINE, INTAKE_TRUSTED_MARKER, INTAKE_TRUSTED_LINE, REWORK_FROM_MARKER, DEFAULT_MAX_REWORKS = 3, REWORK_FROM_RE, CONFIRMATION_TOKENS, MAX_CORRECTION_CANDIDATES = 5, CORRECTION_EXCERPT_CHARS = 200, SHIPFLOW_FOOTER_PREFIX, ISSUE_LINK_RE, NO_CI_GRACE_HOURS = 0.25, REVIEW_SETTLE_MS = 120000, REVIEW_SETTLE_BLOCKER = "external reviews still settling — last head is too recent and no external review has landed since", REVIEW_SETTLE_UNAVAILABLE = "last-head clock unavailable — never merge on unknown review-settle state", TRUSTED_AUTHOR_ASSOCIATIONS;
var init_pr_state = __esm(() => {
  init_shipflow_contract_data();
  FAILING = new Set(["FAILURE", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "ERROR", "STARTUP_FAILURE"]);
  PENDING = new Set(["PENDING", "EXPECTED", "QUEUED", "IN_PROGRESS", "WAITING", "REQUESTED"]);
  NO_VERDICT = new Set(["NEUTRAL", "SKIPPED"]);
  APPROVAL_LABELS = new Set([SHIPFLOW_CONTRACT.labels.names.shipflowApproved, "approved", "✅ approved"]);
  REPORTER_REVIEW_REASON = SHIPFLOW_CONTRACT.labels.names.needsReporterReview;
  ESCALATE_ONCE_REASONS = [
    REWORK_CEILING_REASON,
    CORRECTION_UNREADABLE_REASON,
    REPORTER_GATE_STALE_REASON,
    MERGED_UNREVIEWED_REASON,
    REVIEW_ROUND_CEILING_REASON
  ];
  APPROVED_HEAD_MARKER = SHIPFLOW_CONTRACT.markers.approvedHead;
  APPROVED_HEAD_LINE = new RegExp(`^${APPROVED_HEAD_MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+sha=(\\S+?)\\s*-->$`);
  LOOP_REVIEWED_MARKER = SHIPFLOW_CONTRACT.markers.loopReviewed;
  SF_PR_REVIEW_HEAD_RE = /<!--\s*shipflow:pr-review\s+head:([0-9a-fA-F]{7,40})(?:\s+patch:([0-9a-f]{16,64}))?\s*-->/g;
  SF_PR_REVIEW_STATE_RE = /<!--\s*shipflow:pr-review-state\s+v1\s+([A-Za-z0-9_-]+)\s+sig:[0-9a-f]{64}\s*-->/g;
  INTENT_BLOCKED_BY_DETAIL = {
    label: "blocking input: the `needs-reporter-review` label",
    signal: "blocking input: the PR body's interpretation/deviation signal (no label to remove — removal would be a no-op; reply with a confirmation token; token-less path: apply-then-clear)",
    both: "blocking input: both the `needs-reporter-review` label and the PR body's interpretation/deviation signal"
  };
  INTENT_GATE_OVERRIDE_DETAIL = {
    label: `(no reply) remove the \`${REPORTER_REVIEW_REASON}\` label`,
    both: `(no reply) remove the \`${REPORTER_REVIEW_REASON}\` label`,
    signal: `label removal would be a no-op (no \`${REPORTER_REVIEW_REASON}\` on this PR). Reply with a confirmation token; token-less path is apply-then-clear`
  };
  INTENT_GATE_AUDIT_MARKER = SHIPFLOW_CONTRACT.markers.intentGateCleared;
  INTENT_GATE_AUDIT_LINE = new RegExp(`^${INTENT_GATE_AUDIT_MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} by=\\S+ -->$`);
  INTENT_GATE_AUDIT_AUTHOR_SLUG = normalizeBotLogin(SHIPFLOW_CONTRACT.intentGate.auditAuthorSlug);
  INTAKE_GATE_AUDIT_MARKER = SHIPFLOW_CONTRACT.markers.intakeGateCleared;
  INTAKE_GATE_AUDIT_LINE = new RegExp(`^${INTAKE_GATE_AUDIT_MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} by=\\S+ -->$`);
  INTAKE_TRUSTED_MARKER = SHIPFLOW_CONTRACT.markers.intakeTrusted;
  INTAKE_TRUSTED_LINE = new RegExp(`^${INTAKE_TRUSTED_MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} reporter=(\\S+) permission=(\\S+) -->$`);
  REWORK_FROM_MARKER = SHIPFLOW_CONTRACT.markers.reworkFrom;
  REWORK_FROM_RE = new RegExp(`${REWORK_FROM_MARKER.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s+id=(\\S+?)\\s*-->`, "g");
  CONFIRMATION_TOKENS = new Set(SHIPFLOW_CONTRACT.intentGate.confirmationTokens.map((t) => t.toLowerCase()));
  SHIPFLOW_FOOTER_PREFIX = SHIPFLOW_CONTRACT.prLinks.footerPrefix;
  ISSUE_LINK_RE = /\b(close[sd]?|fix(?:e[sd])?|resolve[sd]?|part of)[:\t\n\f\r ]+#(\d+)/gi;
  TRUSTED_AUTHOR_ASSOCIATIONS = new Set(["OWNER", "MEMBER", "COLLABORATOR"]);
});

// src/escalation-format.ts
function bulletizeReason(reason) {
  if (reason.includes(`
`))
    return reason;
  return enumerateReason(reason, /\s*\((\d+)\)\s*/, "1", (m, text) => `${m}. ${text}`) ?? enumerateReason(reason, /\s*\(([a-z])\)\s*/, "a", (_m, text) => `- ${text}`) ?? reason;
}
function enumerateReason(reason, marker, firstMarker, line) {
  const parts = reason.split(marker);
  if (parts.length < 5)
    return null;
  const lead = parts[0].trim();
  if (parts[1] !== firstMarker)
    return null;
  const items = [];
  for (let i = 1;i + 1 < parts.length; i += 2) {
    const itemText = parts[i + 1].replace(/[;.\s]+$/, "").trim();
    if (!itemText)
      continue;
    items.push(line(parts[i], itemText));
  }
  if (items.length < 2)
    return null;
  return lead ? `${lead}

${items.join(`
`)}` : items.join(`
`);
}
function prodAccessOptionLines(reason) {
  const out = [];
  for (const raw of reason.split(`
`)) {
    const line = raw.trim();
    if (!/\bloop\b/i.test(line))
      continue;
    if (!/\b(grant(?:s|ed|ing)?|give|hand|share|provide|expose)\b/i.test(line))
      continue;
    const prodNoun = /(DATABASE_URL|\b[A-Z][A-Z0-9]*(?:_[A-Z0-9]+)*_(?:KEY|SECRET|TOKEN|URL)\b|\bprod(?:uction)?\s+(?:db|database|credentials?|secrets?|access|api\s*keys?|env)\b|\b(?:access|credentials?|secrets?)\s+(?:to|for|on)\s+(?:the\s+)?prod(?:uction)?\b|\bapi\s*keys?\b)/;
    if (!prodNoun.test(line))
      continue;
    if (/\b(do\s+not|don'?t|never|no)\s+(?:\w+\s+){0,2}(grant|give|hand|share|provide|expose)/i.test(line))
      continue;
    out.push(line);
  }
  return out;
}
function isActionHeading(heading) {
  return /action\s+needed/i.test(heading);
}
function foldSecondarySections(reason) {
  if (!/^###\s/m.test(reason))
    return reason;
  const sections = [{ heading: null, lines: [] }];
  for (const line of reason.split(`
`)) {
    if (/^###\s/.test(line))
      sections.push({ heading: line.replace(/^#+\s*/, "").trim(), lines: [] });
    else
      sections[sections.length - 1].lines.push(line);
  }
  const anyAction = sections.some((s) => s.heading && isActionHeading(s.heading));
  let firstHeaded = true;
  const visibleParts = [];
  const folded = [];
  for (const s of sections) {
    const body = s.lines.join(`
`).trim();
    if (s.heading === null) {
      if (body)
        visibleParts.push(body);
      continue;
    }
    const visible = anyAction ? isActionHeading(s.heading) : firstHeaded;
    firstHeaded = false;
    if (visible)
      visibleParts.push(`### ${s.heading}
${body}`);
    else
      folded.push(s);
  }
  if (folded.length) {
    const summary = folded.map((s) => s.heading).join(" · ");
    const inner = folded.map((s) => folded.length === 1 ? s.lines.join(`
`).trim() : `**${s.heading}**

${s.lines.join(`
`).trim()}`).join(`

`);
    visibleParts.push(`<details>
<summary><b>${summary}</b></summary>

${inner}

</details>`);
  }
  return visibleParts.join(`

`);
}
function detectReplyOnPr(reason) {
  for (const line of reason.split(`
`)) {
    if (!/\bconfirm/i.test(line))
      continue;
    const m = /\bPR\s*#(\d+)/i.exec(line);
    if (m)
      return parseInt(m[1], 10);
  }
  return;
}
function actionSectionLineCount(reason) {
  let inAction = false;
  let n = 0;
  for (const line of reason.split(`
`)) {
    if (/^###\s/.test(line)) {
      inAction = isActionHeading(line);
      continue;
    }
    if (inAction && line.trim())
      n++;
  }
  return n;
}
function normalizeOwner(raw) {
  const login = (raw ?? "").trim().replace(/^@/, "");
  return login || undefined;
}
function proseWordCount(text) {
  return text.replace(/`[^`]+`/g, "code").split(/\s+/).filter(Boolean).length;
}
function overlongActionLines(reason) {
  const offenders = [];
  let inActionSection = false;
  let inFence = false;
  for (const line of reason.split(`
`)) {
    if (/^\s*```/.test(line.trim())) {
      inFence = !inFence;
      continue;
    }
    if (inFence)
      continue;
    if (/^###\s/.test(line)) {
      inActionSection = isActionHeading(line);
      continue;
    }
    if (!inActionSection)
      continue;
    const t = line.trim();
    if (t.startsWith("|")) {
      const cells = t.replace(/^\|/, "").replace(/\|$/, "").split("|");
      if (cells.some((cell) => proseWordCount(cell) > ACTION_LINE_WORD_LIMIT))
        offenders.push(t);
      continue;
    }
    if (proseWordCount(line) > ACTION_LINE_WORD_LIMIT)
      offenders.push(t);
  }
  return offenders;
}
function foldedSectionProse(reason) {
  const sections = [];
  let current;
  let inFence = false;
  for (const line of reason.split(`
`)) {
    const t = line.trim();
    if (/^```/.test(t)) {
      inFence = !inFence;
      continue;
    }
    if (inFence)
      continue;
    if (/^###\s/.test(line)) {
      current = isActionHeading(line) ? undefined : { heading: line.replace(/^#+\s*/, "").trim(), words: 0, overlong: [] };
      if (current)
        sections.push(current);
      continue;
    }
    if (!current || !t || /^(?: {4}|\t)/.test(line))
      continue;
    if (t.startsWith("|")) {
      const cells = t.replace(/^\|/, "").replace(/\|$/, "").split("|");
      if (cells.some((cell) => proseWordCount(cell) > ACTION_LINE_WORD_LIMIT))
        current.overlong.push(t);
      continue;
    }
    const words = proseWordCount(line);
    current.words += words;
    if (words > ACTION_LINE_WORD_LIMIT)
      current.overlong.push(t);
  }
  return sections;
}
function hasCompleteReplyChoices(reason) {
  const choices = new Set;
  let complete = true;
  let columns;
  let lastN;
  const text = (value) => value.trim().replace(/^[*_]+|[*_]+$/g, "").trim();
  const add = (number, answer, consequence) => {
    answer = text(answer);
    if (!/^\d+$/.test(number) || !answer || !text(consequence))
      complete = false;
    else
      choices.add(`${Number(number)}:${answer.toLowerCase().replace(/\s+/g, " ")}`);
  };
  for (const line of reason.split(`
`)) {
    if (line.trim().startsWith("|")) {
      const cells = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map(text);
      if (cells[0] === "#") {
        columns = cells.map((c) => c.toLowerCase());
        lastN = undefined;
        continue;
      }
      if (!columns || cells.every((c) => !c || /^:?-+:?$/.test(c)))
        continue;
      const answerIndex = columns.findIndex((c) => /^(decision|option|answer|choice)$/.test(c));
      if (answerIndex < 0)
        continue;
      const consequenceIndex = columns.findIndex((c) => /^(if chosen|consequence|outcome|then|result)$/.test(c));
      const option = cells[answerIndex] ?? "";
      const arrow = option.indexOf("→");
      let number = cells[0];
      if (!number)
        number = lastN ?? "";
      else if (/^\d+$/.test(number))
        lastN = number;
      add(number, arrow < 0 ? option : option.slice(0, arrow), cells[consequenceIndex] || (arrow < 0 ? "" : option.slice(arrow + 1)));
      continue;
    }
    columns = undefined;
    lastN = undefined;
    for (const c of replyChoicesOnLine(line))
      add(String(c.n), c.answer, c.consequence);
  }
  return complete && choices.size >= 2;
}
function replyChoiceText(value) {
  return value.trim().replace(/^[*_]+|[*_]+$/g, "").trim();
}
function replyChoicesOnLine(line) {
  const displayed = line.replace(/[*_]+(?=\d+:)/g, "").replace(/(\d+:)[*_]+(?=[ \t]|$)/g, "$1");
  const first = /^([ \t]*(?:>[ \t]*)*(?:[-*+][ \t]+)?)(\d+):(?!\d)[ \t]*/.exec(displayed);
  if (!first)
    return [];
  const alternatives = displayed.slice(first[1].length);
  const urls = [...alternatives.matchAll(/https?:\/\/[^\s<>]+/gi)];
  const replies = [...alternatives.matchAll(/(?:^|[·/;,|][ \t]*)(?:[-*+][ \t]+)?(\d+):(?!\d)[ \t]*/g)].filter((reply) => {
    const numberIndex = reply.index + reply[0].indexOf(reply[1]);
    return !urls.some((url) => numberIndex >= url.index && numberIndex < url.index + url[0].length);
  });
  const out = [];
  for (let i = 0;i < replies.length; i++) {
    const reply = replies[i];
    const option = alternatives.slice(reply.index + reply[0].length, replies[i + 1]?.index).trim().replace(/[·/;,|]$/, "").trim();
    const arrow = option.indexOf("→");
    out.push({
      n: Number(reply[1]),
      answer: replyChoiceText(arrow < 0 ? option : option.slice(0, arrow)),
      consequence: replyChoiceText(arrow < 0 ? "" : option.slice(arrow + 1))
    });
  }
  return out;
}
function isRecommendationCell(cell) {
  const match = /^([*_]*)recommendation([*_]*)$/i.exec(cell.trim());
  if (!match)
    return false;
  if (!match[1] && !match[2])
    return true;
  const runs = [];
  for (const [side, markers] of [match[1], match[2]].entries()) {
    const parts = markers.match(/\*+|_+/g) ?? [];
    for (const [i, part] of parts.entries()) {
      runs.push({
        marker: part[0],
        left: side === 0,
        size: part.length,
        open: side === 0 || i < parts.length - 1 && (i > 0 || part[0] === "*"),
        close: side === 1 || i > 0 && (i < parts.length - 1 || part[0] === "*")
      });
    }
  }
  for (let end = 0;end < runs.length; end++) {
    const closer = runs[end];
    while (closer.close && closer.size) {
      let start = end - 1;
      for (;start >= 0; start--) {
        const opener2 = runs[start];
        if (!opener2.size || !opener2.open || opener2.marker !== closer.marker)
          continue;
        if ((opener2.close || closer.open) && closer.size % 3 !== 0 && (opener2.size + closer.size) % 3 === 0)
          continue;
        break;
      }
      if (start < 0)
        break;
      const opener = runs[start];
      if (!opener.left || closer.left || runs.slice(start + 1, end).some((run) => run.size))
        return false;
      const used = opener.size > 1 && closer.size > 1 ? 2 : 1;
      opener.size -= used;
      closer.size -= used;
    }
  }
  return runs.every((run) => run.size === 0);
}
function normalizeDecisionTableHashes(reason) {
  const isDecisionHeader = (cols) => cols.some((c) => /^(decision|option|answer|choice|recommendation)$/.test(c));
  const cellText = (value) => value.trim().replace(/^[*_]+|[*_]+$/g, "").trim();
  const lines = reason.split(`
`);
  let active = false;
  let lastN;
  return lines.map((line) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) {
      active = false;
      lastN = undefined;
      return line;
    }
    const cells = trimmed.replace(/^\|/, "").replace(/\|$/, "").split("|");
    const texts = cells.map(cellText);
    if (texts[0] === "#") {
      active = isDecisionHeader(texts.map((c) => c.toLowerCase()));
      lastN = undefined;
      return line;
    }
    if (!active)
      return line;
    if (texts.every((c) => !c || /^:?-+:?$/.test(c)))
      return line;
    const number = texts[0];
    if (!number)
      return line;
    if (!/^\d+$/.test(number))
      return line;
    if (lastN === number) {
      const rebuilt = cells.map((c, i) => i === 0 ? "   " : c).join("|");
      return `|${rebuilt}|`;
    }
    lastN = number;
    return line;
  }).join(`
`);
}
function lintEscalationReason(reason) {
  const r = normalizeDecisionTableHashes(reason).trim();
  const problems = [];
  if (!r)
    return ["no reason given — state the decision or action the human must take"];
  if (r.includes("`")) {
    problems.push("contains a literal backtick (U+0060) — remove every backtick from the source reason, including escaped or folded text");
  }
  if (/\?\s*$/m.test(r) && !/\*\*recommendation:?\*\*/i.test(r)) {
    problems.push(`contains an open question ("?") but no **Recommendation:** line — every question put to a human must carry the loop's recommended answer`);
  }
  if (/see the issue body/i.test(r)) {
    problems.push('says "see the issue body" — an escalation must be self-contained; inline the substance');
  }
  const tableHeaders = r.matchAll(/^\s*\|\s*#\s*\|([^\n]*)$/gm);
  const hasDecisionTable = [...tableHeaders].some((header) => header[1].split("|").some(isRecommendationCell));
  if (hasDecisionTable && STANDALONE_RECOMMENDATION_RE.test(r)) {
    problems.push("carries both a decision table with a Recommendation column and a separate **Recommendation:** line — state each recommendation once, in the table row it belongs to");
  }
  const actionLines = actionSectionLineCount(r);
  if (actionLines > ACTION_SECTION_LINE_CAP) {
    problems.push(`"Action needed" section is ${actionLines} visible lines — cap ${ACTION_SECTION_LINE_CAP}: one line per step or option, move detail into a "### Why it's blocked" section (it folds; ${FOLDED_SECTION_WORD_CAP} words of prose at most)`);
  }
  if (r.includes(`
`) && !r.split(`
`).some((l) => /^###\s/.test(l) && isActionHeading(l))) {
    problems.push('structured reason is missing the "### \uD83D\uDC64 Action needed" section — lead with the concrete steps');
  }
  for (const line of prodAccessOptionLines(r)) {
    problems.push(`offers the loop production access ("${line.slice(0, 60)}…") — the loop never gets a prod DATABASE_URL/secret; ` + 'make the option "operator runs it" or "reproduce on a local DB first"');
  }
  if (r.includes(`
`) && !hasCompleteReplyChoices(r)) {
    problems.push("needs at least two distinct enumerated reply choices, each with a nonempty answer and consequence — use 1: done → loop re-reviews / 1: skip → loop parks this; tables need an If chosen column (or an arrow in each option)");
  }
  for (const line of overlongActionLines(r)) {
    problems.push(`"Action needed" line over ${ACTION_LINE_WORD_LIMIT} words ("${line.slice(0, 60)}…") — ` + `a step (or table cell) must read in one breath; move the detail to "### Why it's blocked" (it renders folded; ${FOLDED_SECTION_WORD_CAP} words of prose at most)`);
  }
  for (const section of foldedSectionProse(r)) {
    if (section.words > FOLDED_SECTION_WORD_CAP) {
      problems.push(`"${section.heading}" section is ${section.words} words of prose — cap ${FOLDED_SECTION_WORD_CAP}: keep what the reader needs in order to choose, ` + "put three or more parallel facts (measurements, per-case results) in a table (tables are not counted), leave the rest on the PR or issue");
    }
    for (const line of section.overlong) {
      problems.push(`"${section.heading}" line over ${ACTION_LINE_WORD_LIMIT} words ("${line.slice(0, 60)}…") — ` + "one point per line (or table cell); split it into bullets or cut it");
    }
  }
  return problems;
}
function parseDecisionReplies(body) {
  if (!body)
    return [];
  const byNumber = new Map;
  const marker = /(?:^|,)\s*(\d+)\s*:\s*([^]*?)(?=,\s*\d+\s*:|$)/g;
  for (const line of normalizeReplyText(body).split(`
`)) {
    if (!/^\s*\d+\s*:/.test(line))
      continue;
    for (const m of line.matchAll(marker)) {
      const answer = m[2].trim();
      if (answer)
        byNumber.set(Number(m[1]), answer);
    }
  }
  return [...byNumber].map(([n, answer]) => ({ n, answer }));
}
function normalizeReplyText(body) {
  return body.replace(/\r\n?/g, `
`).replace(REPLY_ODD_SPACE, " ");
}
function parseDecisionRepliesLoose(body) {
  if (!body)
    return [];
  const byNumber = new Map;
  for (const line of normalizeReplyText(body).split(`
`)) {
    if (/^\s*\d+\s*:/.test(line)) {
      for (const d of parseDecisionReplies(line))
        byNumber.set(d.n, d.answer);
      continue;
    }
    const m = DECISION_LOOSE_LINE.exec(line);
    if (!m)
      continue;
    const answer = m[2].trim();
    if (answer)
      byNumber.set(Number(m[1]), answer);
  }
  return [...byNumber].map(([n, answer]) => ({ n, answer }));
}
function ackCell(s) {
  let out = neutralizeInline(s.replace(/`/g, ""));
  if ([...out].length > 80)
    out = [...out].slice(0, 79).join("").trimEnd() + "…";
  return out;
}
function renderReplyAck(decisions) {
  const read = decisions.length ? decisions.map((d) => "`" + `${d.n}: ${ackCell(d.answer)}` + "`").join(" · ") : "a free-text decision";
  return `✅ **Reply received** — read as ${read}; the loop resumes on its next pass.

${SHIPFLOW_CONTRACT.markers.loop}`;
}
function findHumanReplyAfterEscalation(comments) {
  let banner = -1;
  comments.forEach((c, i) => {
    if (c.viewerDidAuthor !== false && isEscalationBanner(c.body))
      banner = i;
  });
  if (banner < 0)
    return null;
  for (let i = comments.length - 1;i > banner; i--) {
    const c = comments[i];
    if ((c.authorLogin ?? "").endsWith("[bot]"))
      continue;
    if (c.viewerDidAuthor !== true && !TRUSTED_AUTHOR_ASSOCIATIONS.has((c.authorAssociation ?? "").trim().toUpperCase()))
      continue;
    const typed = stripQuotedLines(c.body).trim();
    if (!typed || bodyIsMachinery(typed))
      continue;
    return { index: i, body: typed };
  }
  return null;
}
function encodePrecedentContext(category, reason) {
  const q = Buffer.from(reason, "utf8").toString("base64");
  return `${SHIPFLOW_CONTRACT.markers.precedentContext} cat=${category} q=${q} -->`;
}
function renderEscalateOnceMarker(pr, reason) {
  return `${SHIPFLOW_CONTRACT.markers.escalateOnce} pr=${pr} reason=${reason} -->`;
}
function formatConfirmationPointer(repo, once) {
  if (!POINTER_REPO.test(repo) || !Number.isSafeInteger(once.pr) || once.pr <= 0 || !CONFIRMATION_POINTER_REASONS.some((r) => r === once.reason)) {
    throw new Error("Confirmation pointers require owner/repo, a positive PR number, and a reporter-gate refusal reason.");
  }
  return [
    `⏸ Confirm on PR #${once.pr} → https://github.com/${repo}/pull/${once.pr}#new_comment_field`,
    "",
    SHIPFLOW_CONTRACT.markers.loop,
    renderEscalateOnceMarker(once.pr, once.reason)
  ].join(`
`);
}
function confirmationPointer(body) {
  if (!body)
    return;
  const lines = body.split(`
`).map((l) => l.trimEnd()).filter(Boolean);
  const match = /^⏸ Confirm on PR #(\d+) → https:\/\/github\.com\/([^/]+\/[^/]+)\/pull\/\1#new_comment_field$/.exec(lines[0] ?? "");
  if (!match || !POINTER_REPO.test(match[2]) || lines[1] !== SHIPFLOW_CONTRACT.markers.loop || lines.length < 3)
    return;
  const pr = Number(match[1]);
  if (!Number.isSafeInteger(pr) || pr <= 0 || String(pr) !== match[1])
    return;
  const markers = lines.slice(2);
  if (!markers.every((line) => CONFIRMATION_POINTER_REASONS.some((reason) => line === renderEscalateOnceMarker(pr, reason))))
    return;
  return { repo: match[2], pr, markers };
}
function parseEscalateOnceKey(forPr, onceReason) {
  const raw = (forPr ?? "").trim();
  const reason = (onceReason ?? "").trim();
  if (!raw && !reason)
    return;
  if (!raw || !reason) {
    return new Error("--for-pr and --once-reason must be given together — a half-written escalate-once key suppresses nothing and the PR re-escalates every tick (issue #488).");
  }
  if (!/^#?\d+$/.test(raw) || Number(raw.replace("#", "")) <= 0) {
    return new Error(`--for-pr ${JSON.stringify(forPr)} is not a PR number.`);
  }
  if (!ESCALATE_ONCE_REASONS.includes(reason)) {
    return new Error(`--once-reason ${JSON.stringify(onceReason)} is not an escalate-once reason — valid: ${ESCALATE_ONCE_REASONS.join(", ")}. Copy it from the inbox row's \`escalateOnceReason\`.`);
  }
  return { pr: Number(raw.replace("#", "")), reason };
}
function escalateOnceLineRe(pr, reason, flags = "m") {
  const token = SHIPFLOW_CONTRACT.markers.escalateOnce.replace(RE_ESCAPE, "\\$&");
  return new RegExp(`^${token}[ \\t]+pr=${pr}[ \\t]+reason=${reason}[ \\t]*-->[ \\t\\r]*$`, flags);
}
function isEscalationBanner(body) {
  return !!body && body.trimStart().startsWith(SHIPFLOW_CONTRACT.markers.escalationBannerHeading);
}
function hasEscalateOnceMarker(body, pr, reason, repo) {
  if (!body || !reason)
    return false;
  const pointer = confirmationPointer(body);
  if (pointer)
    return pointer.pr === pr && (!repo || pointer.repo.toLowerCase() === repo.toLowerCase()) && pointer.markers.includes(renderEscalateOnceMarker(pr, reason));
  if (!isEscalationBanner(body))
    return false;
  return escalateOnceLineRe(String(pr), reason.replace(RE_ESCAPE, "\\$&")).test(body);
}
function extractEscalateOnceMarkers(body) {
  const pointer = confirmationPointer(body);
  if (pointer)
    return [...new Set(pointer.markers)];
  if (!body || !isEscalationBanner(body))
    return [];
  const found = body.match(escalateOnceLineRe("\\d+", "[^\\s>]+", "gm")) ?? [];
  return [...new Set(found.map((l) => l.trim()))];
}
function preserveEscalateOnceMarkers(next, existing) {
  const kept = extractEscalateOnceMarkers(existing).filter((m) => !extractEscalateOnceMarkers(next).includes(m));
  return kept.length ? `${next}
${kept.join(`
`)}` : next;
}
function neutralizeMarkers(text) {
  const prefix = SHIPFLOW_CONTRACT.markers.markerPrefix;
  return String(text ?? "").split(prefix).join(`&lt;${prefix.slice(1)}`);
}
function neutralizeInline(text) {
  return neutralizeMarkers(String(text ?? "").replace(/\s+/g, " ").trim());
}
function inlineNumber(value) {
  return Number(value);
}
function formatPrecedentSuggestion(m) {
  const p = m.precedent;
  if (!p)
    return "";
  const note = m.classDemoted ? "This class was demoted after reversals — it is never auto-applied." : m.outcome === "reconfirm" ? "It is due for re-confirmation — confirm it still holds." : "This class is never auto-applied — reply to reuse it or answer fresh.";
  return [
    "<details>",
    "<summary><b>Precedent on file — you answered this before</b></summary>",
    "",
    `On #${inlineNumber(p.sourceIssue)}, @${neutralizeInline(p.author)} answered: "${neutralizeMarkers(p.answer)}" ([original reply](${neutralizeInline(p.sourceUrl)})).`,
    `Reply \`same\` to reuse it, or answer fresh. ${note}`,
    "",
    "</details>"
  ].join(`
`);
}
function formatPrecedentDisclosure(m) {
  const p = m.precedent;
  if (!p)
    return "";
  const category = neutralizeInline(m.category);
  return [
    `\uD83D\uDD01 **Auto-resolved per your #${inlineNumber(p.sourceIssue)} decision** — reply \`undo\` to reverse it.`,
    "",
    `**Decision reused:** "${neutralizeMarkers(p.answer)}" — @${neutralizeInline(p.author)}, [original reply](${neutralizeInline(p.sourceUrl)})`,
    "",
    "<details>",
    `<summary><b>What was auto-applied — ${category}</b></summary>`,
    "",
    `**Matched precedent:** \`${neutralizeInline(m.fingerprint)}\` · reuse ${inlineNumber(p.reuseCount)} · expires ${neutralizeInline(String(p.expiresAt ?? "").slice(0, 10))}`,
    "**Undo:** one reply `undo` (or `no`) reverses this, retires the precedent, and re-escalates the question to you.",
    "",
    "</details>",
    `${SHIPFLOW_CONTRACT.markers.precedentApplied} pid=${neutralizeInline(p.id)} cat=${category} -->`
  ].join(`
`);
}
function findLatestEscalationComment(comments) {
  for (let i = comments.length - 1;i >= 0; i--) {
    const c = comments[i];
    if (c.viewerDidAuthor === false)
      continue;
    if (isEscalationBanner(c.body))
      return c;
  }
  return null;
}
function formatEscalationBody(reason, opts = {}) {
  if (opts.category && !(opts.category in ESCALATION_CATEGORIES)) {
    throw new Error(`Unknown escalation category "${opts.category}" — valid: ${Object.keys(ESCALATION_CATEGORIES).join(", ")}`);
  }
  const rawReason = reason.trim();
  const why = foldSecondarySections(bulletizeReason(neutralizeMarkers(normalizeDecisionTableHashes(rawReason)))) || "_No reason given._";
  const owner = normalizeOwner(opts.owner);
  const tail = [
    ...opts.category ? [`\`${neutralizeInline(opts.category)}\``] : [],
    ...owner ? [`@${neutralizeInline(owner)} decides`] : []
  ];
  const banner = tail.length ? `${SHIPFLOW_CONTRACT.markers.escalationBannerHeading} — ${tail.join(" · ")}` : ESCALATION_BANNER;
  const replyOnPr = opts.repo ? detectReplyOnPr(reason) : undefined;
  const replyOn = replyOnPr ? [`**Reply on PR #${replyOnPr}, not here →** https://github.com/${neutralizeInline(opts.repo)}/pull/${replyOnPr}#new_comment_field`, ""] : [];
  const stamp = opts.updatedAt && !Number.isNaN(opts.updatedAt.getTime()) ? renderEscalationUpdatedMarker(opts.updatedAt) : undefined;
  return [
    banner,
    "",
    ...replyOn,
    why,
    "",
    "---",
    `<sub>Reply \`1: <answer>\` per numbered item — the **\`${SHIPFLOW_CONTRACT.labels.names.needsHuman}\`** label clears and the loop resumes.</sub>`,
    ...opts.category ? [encodePrecedentContext(opts.category, rawReason)] : [],
    ...opts.once ? [renderEscalateOnceMarker(opts.once.pr, opts.once.reason)] : [],
    ...stamp ? [stamp] : []
  ].join(`
`);
}
function renderEscalationUpdatedMarker(at) {
  const ts = rfc3339UTC(at);
  if (!ts)
    throw new Error("escalation-updated stamp requires a valid Date");
  return `${SHIPFLOW_CONTRACT.markers.escalationUpdated} at=${ts} -->`;
}
function rfc3339UTC(at) {
  if (!(at instanceof Date) || Number.isNaN(at.getTime()))
    return null;
  return at.toISOString().replace(/\.\d{3}Z$/, "Z");
}
var ESCALATION_CATEGORIES, ACTION_SECTION_LINE_CAP = 10, ACTION_LINE_WORD_LIMIT, FOLDED_SECTION_WORD_CAP = 60, STANDALONE_RECOMMENDATION_RE, REPLY_ODD_SPACE, DECISION_LOOSE_LINE, CONFIRMATION_POINTER_REASONS, POINTER_REPO, RE_ESCAPE, ESCALATION_BANNER;
var init_escalation_format = __esm(() => {
  init_shipflow_contract_data();
  init_pr_state();
  ESCALATION_CATEGORIES = {
    "money-write": "Enabling this writes real money-bearing values (prices, payouts, billing) to live systems. " + "A bad value reaches customers immediately, and transactions made at a wrong value can't be " + "undone by reverting data. The loop never self-authorizes money writes — a human owns the go/no-go.",
    "prod-config": "This changes production configuration (env vars, flags, infrastructure) whose blast radius " + "spans everything behind it; a mistake can take production down or silently change live " + "behavior. The loop never applies production config itself.",
    security: "This touches a security- or trust-critical surface (authn/authz, secrets, injection-prone " + "parsing) where a mistake is exploitable and autonomous validation can't establish safety.",
    "missing-secret": "The work is blocked on a credential, secret, or account only a human can provision. Nothing " + "is wrong with the code — the loop lacks access it cannot grant itself. Production data access " + "is never the remedy: the loop works against a local DB, and a prod write is the operator's step.",
    "external-dependency": "Blocked on an external system or third party (vendor approval, DNS, a service outside this " + "repo) that the loop cannot drive.",
    invalid: "The issue looks invalid, duplicate, or out of scope; closing someone's issue is a judgment " + "call the loop leaves to a human.",
    design: "This changes what people see or how they interact (a new screen, layout, visual, or flow), and " + "taste and product fit are the reporter's call. A design built first and rejected later costs a " + "full rework, so the loop proposes the design here and builds only the option approved."
  };
  ACTION_LINE_WORD_LIMIT = SHIPFLOW_CONTRACT.readability.visibleLineWordCap;
  STANDALONE_RECOMMENDATION_RE = /^\s*\*\*recommendation:?\*\*/im;
  REPLY_ODD_SPACE = /[\v\u0085\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]/g;
  DECISION_LOOSE_LINE = /^\s*(\d+)(?:[.)]\s+|\s+[-–]\s+)(\S.*)$/;
  CONFIRMATION_POINTER_REASONS = [REWORK_CEILING_REASON, CORRECTION_UNREADABLE_REASON, REPORTER_GATE_STALE_REASON];
  POINTER_REPO = /^[A-Za-z0-9][A-Za-z0-9-]*\/[A-Za-z0-9_.-]+$/;
  RE_ESCAPE = /[.*+?^${}()|[\]\\]/g;
  ESCALATION_BANNER = `${SHIPFLOW_CONTRACT.markers.escalationBannerHeading} — the loop is parked here until you reply.`;
});

// src/config.ts
import { readFileSync, writeFileSync, mkdirSync, existsSync, unlinkSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { homedir } from "node:os";
import { createHash } from "node:crypto";
function baseConfigDir() {
  return process.env.SHIPFLOW_CONFIG_DIR || DEFAULT_BASE;
}
function activeProfile() {
  return (process.env.SHIPFLOW_PROFILE ?? "").trim();
}
function configDir() {
  const profile = activeProfile();
  return profile ? join(baseConfigDir(), "profiles", profile) : baseConfigDir();
}
function listProfiles() {
  try {
    return readdirSync(join(baseConfigDir(), "profiles"), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort();
  } catch {
    return [];
  }
}
function credentialsForProfile(name) {
  const dir = name ? join(baseConfigDir(), "profiles", name) : baseConfigDir();
  return readJsonOr(join(dir, "credentials.json"), null);
}
function ensureDir() {
  const dir = configDir();
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true, mode: 448 });
  }
}
function readJsonOr(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch {
    return fallback;
  }
}
function writeJson(path, value) {
  ensureDir();
  writeFileSync(path, JSON.stringify(value, null, 2) + `
`, {
    encoding: "utf-8",
    mode: 384
  });
}
function refreshOpts(creds) {
  return {
    refreshToken: creds.refreshToken,
    onRefreshed: (t) => saveCredentials({ ...creds, jwt: t.token, refreshToken: t.refreshToken, expiresAt: t.expiresAt })
  };
}
function projectCacheKeyForRepoPath(absRepoRoot) {
  return createHash("sha256").update(absRepoRoot).digest("hex").slice(0, 16);
}
function parseBool(v) {
  if (v == null)
    return false;
  return ["true", "1", "on", "yes"].includes(v.trim().toLowerCase());
}
function resolveAutoIssue() {
  if (process.env.SHIPFLOW_AUTO_ISSUE != null)
    return parseBool(process.env.SHIPFLOW_AUTO_ISSUE);
  return loadConfig().autoIssue === true;
}
function resolveIssueTrack() {
  const envTrack = process.env.SHIPFLOW_ISSUE_TRACK?.trim().toLowerCase();
  if (envTrack) {
    return ISSUE_TRACK_MODES.includes(envTrack) ? envTrack : "auto";
  }
  const cfg = loadConfig();
  if (cfg.issueTrack && ISSUE_TRACK_MODES.includes(cfg.issueTrack)) {
    return cfg.issueTrack;
  }
  const envAuto = process.env.SHIPFLOW_AUTO_ISSUE;
  if (envAuto != null && envAuto !== "")
    return parseBool(envAuto) ? "auto" : "ask";
  if (cfg.autoIssue !== undefined)
    return cfg.autoIssue ? "auto" : "ask";
  return "auto";
}
function resolveAutoRelatePr() {
  const env = process.env.SHIPFLOW_AUTO_RELATE_PR;
  if (env != null && env !== "")
    return parseBool(env);
  const cfg = loadConfig();
  if (cfg.autoRelatePr !== undefined)
    return cfg.autoRelatePr;
  return resolveIssueTrack() === "auto";
}
function resolveAutoPr() {
  const env = process.env.SHIPFLOW_AUTO_PR;
  if (env != null && env !== "")
    return parseBool(env);
  const cfg = loadConfig();
  if (cfg.autoPr !== undefined)
    return cfg.autoPr;
  return resolveIssueTrack() === "auto";
}
function resolveAutoFix() {
  const env = process.env.SHIPFLOW_AUTO_FIX;
  if (env != null && env !== "")
    return parseBool(env);
  const cfg = loadConfig();
  if (cfg.autoFix !== undefined)
    return cfg.autoFix;
  return resolveAutoPr();
}
function resolveLoopMode() {
  return resolveEnumKnob("SHIPFLOW_LOOP_MODE", loadConfig().loopMode, LOOP_MODES, "full");
}
function resolveLiveReload() {
  const env = process.env.SHIPFLOW_LIVE_RELOAD;
  if (env != null && env !== "")
    return parseBool(env);
  return loadConfig().liveReload;
}
function parseIntOr(v, fallback) {
  if (typeof v === "number")
    return Number.isFinite(v) && v >= 0 ? v : fallback;
  if (v == null || v.trim() === "")
    return fallback;
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}
function parseBoolStrict(key, v) {
  const s = (v ?? "").trim().toLowerCase();
  if (BOOL_TRUE_WORDS.includes(s))
    return true;
  if (BOOL_FALSE_WORDS.includes(s))
    return false;
  throw new Error(`${key} must be one of: ${[...BOOL_TRUE_WORDS, ...BOOL_FALSE_WORDS].join(", ")} (got: ${v})`);
}
function parseIntStrict(key, v) {
  const s = (v ?? "").trim();
  if (!/^\d+$/.test(s) || !Number.isSafeInteger(Number(s))) {
    throw new Error(`${key} must be a non-negative whole number (got: ${v})`);
  }
  return Number(s);
}
function resolveBoolKnob(envKey, configured, dflt) {
  const env = process.env[envKey];
  if (env != null && env !== "")
    return parseBool(env);
  return configured === undefined ? dflt : configured;
}
function resolveIntKnob(envKey, configured, dflt) {
  const env = process.env[envKey];
  if (env != null && env !== "")
    return parseIntOr(env, dflt);
  return parseIntOr(configured, dflt);
}
function resolveEnumKnob(envKey, configured, allowed, dflt) {
  const env = process.env[envKey];
  const raw = env != null && env.trim() !== "" ? env.trim() : configured ?? dflt;
  return allowed.includes(raw) ? raw : dflt;
}
function resolveRequireCi() {
  return resolveBoolKnob("SHIPFLOW_REQUIRE_CI", loadConfig().requireCi, true);
}
function resolveMergePolicy() {
  return resolveEnumKnob("SHIPFLOW_MERGE_POLICY", loadConfig().mergePolicy, MERGE_POLICIES, "manual");
}
function resolveMaxFixAttempts() {
  return resolveIntKnob("SHIPFLOW_MAX_FIX_ATTEMPTS", loadConfig().maxFixAttempts, 3);
}
function resolveWipLimit() {
  return resolveIntKnob("SHIPFLOW_WIP_LIMIT", loadConfig().wipLimit, 10);
}
function resolveStalePrHours() {
  return resolveIntKnob("SHIPFLOW_STALE_PR_HOURS", loadConfig().stalePrHours, 48);
}
function resolveBugHunt() {
  return resolveBoolKnob("SHIPFLOW_BUG_HUNT", loadConfig().bugHunt, true);
}
function resolveBugHuntCap() {
  return resolveIntKnob("SHIPFLOW_BUG_HUNT_CAP", loadConfig().bugHuntCap, 5);
}
function resolveRequireReview() {
  return resolveBoolKnob("SHIPFLOW_REQUIRE_REVIEW", loadConfig().requireReview, true);
}
function resolvePickupScope() {
  return resolveEnumKnob("SHIPFLOW_PICKUP_SCOPE", loadConfig().pickupScope, PICKUP_SCOPES, "assigned");
}
function resolveIntentGateMode() {
  return resolveEnumKnob("SHIPFLOW_INTENT_GATE", loadConfig().intentGate, INTENT_GATE_MODES, "strict");
}
function resolveConflictSweep() {
  return resolveBoolKnob("SHIPFLOW_CONFLICT_SWEEP", loadConfig().conflictSweep, false);
}
function resolveIntakeApproval() {
  const raw = (process.env.SHIPFLOW_INTAKE_APPROVAL ?? loadConfig().intakeApproval ?? "code-org").trim().toLowerCase();
  return INTAKE_APPROVAL_MODES.includes(raw) ? raw : "code-org";
}
function resolveSignoffOwner() {
  const env = process.env.SHIPFLOW_SIGNOFF_OWNER;
  const raw = env != null && env.trim() !== "" ? env : loadConfig().signoffOwner ?? "";
  return normalizeOwner(raw);
}
function resolveLoopWorkerModel() {
  const env = process.env.SHIPFLOW_LOOP_WORKER_MODEL?.trim();
  if (env)
    return env;
  return loadConfig().loopWorkerModel?.trim() || undefined;
}
function resolveCliDriftPollSeconds() {
  const env = process.env.SHIPFLOW_CLI_DRIFT_POLL_SECONDS;
  if (env != null && env !== "")
    return parseIntOr(env, 180);
  return parseIntOr(loadConfig().cliDriftPollSeconds, 180);
}
function isValidAppSlug(v) {
  return APP_SLUG_RE.test(normalizeBotLogin(v));
}
function resolveIntentGateAuditAuthorSlug() {
  const contractDefault = normalizeBotLogin(SHIPFLOW_CONTRACT.intentGate.auditAuthorSlug);
  const candidates = [
    ["env SHIPFLOW_APP_SLUG", () => process.env.SHIPFLOW_APP_SLUG],
    ["env GITHUB_APP_SLUG", () => process.env.GITHUB_APP_SLUG],
    ["config app-slug", () => loadConfig().appSlug]
  ];
  for (const [source, read] of candidates) {
    const raw = read();
    const slug = normalizeBotLogin(raw);
    if (slug === "")
      continue;
    if (!APP_SLUG_RE.test(slug)) {
      return { slug: contractDefault, source: "contract default", rejected: `${source}=${JSON.stringify(raw)}` };
    }
    return { slug, source };
  }
  return { slug: contractDefault, source: "contract default" };
}
function resolveApiUrl(flagUrl) {
  return flagUrl || process.env.SHIPFLOW_API_URL || loadConfig().apiUrl || DEFAULT_API_URL;
}
function resolveAuthToken() {
  const creds = loadCredentials();
  if (creds?.jwt)
    return { token: creds.jwt, kind: "jwt" };
  const k = process.env.SHIPFLOW_API_KEY || loadConfig().apiKey;
  return k ? { token: k, kind: "apiKey" } : null;
}
function resolveApiKey() {
  const a = resolveAuthToken();
  return a?.token;
}
var INTAKE_APPROVAL_MODES, DEFAULT_BASE, configFile = () => join(configDir(), "config.json"), credsFile = () => join(configDir(), "credentials.json"), projectsFile = () => join(configDir(), "projects.json"), MERGE_POLICIES, PICKUP_SCOPES, INTENT_GATE_MODES, ISSUE_TRACK_MODES, LOOP_MODES, loadConfig = () => readJsonOr(configFile(), {}), saveConfig = (c) => writeJson(configFile(), c), clearConfig = () => {
  try {
    unlinkSync(configFile());
  } catch {}
}, loadCredentials = () => readJsonOr(credsFile(), null), saveCredentials = (c) => writeJson(credsFile(), c), clearCredentials = () => {
  try {
    unlinkSync(credsFile());
  } catch {}
}, loadProjectCache = () => readJsonOr(projectsFile(), {}), saveProjectCache = (c) => writeJson(projectsFile(), c), BOOL_TRUE_WORDS, BOOL_FALSE_WORDS, APP_SLUG_RE, DEFAULT_API_URL = "https://shipflow-api.fooniemagus.com";
var init_config = __esm(() => {
  init_escalation_format();
  init_shipflow_contract_data();
  init_pr_state();
  INTAKE_APPROVAL_MODES = ["code-org", "reporter", "off"];
  DEFAULT_BASE = join(homedir(), ".config", "renaissshipflow");
  MERGE_POLICIES = ["manual", "auto-on-green", "auto-timeout"];
  PICKUP_SCOPES = ["assigned", "all"];
  INTENT_GATE_MODES = ["strict", "trusted"];
  ISSUE_TRACK_MODES = ["off", "ask", "auto"];
  LOOP_MODES = ["full", "fix"];
  BOOL_TRUE_WORDS = ["true", "1", "on", "yes"];
  BOOL_FALSE_WORDS = ["false", "0", "off", "no"];
  APP_SLUG_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/;
});

// src/prompts.ts
var exports_prompts = {};
__export(exports_prompts, {
  promptYesNo: () => promptYesNo,
  promptText: () => promptText,
  promptSelect: () => promptSelect
});
import { createInterface } from "node:readline";
function declaredHeadless() {
  const ci = (process.env.CI ?? "").toLowerCase();
  const headless = (process.env.SHIPFLOW_HEADLESS ?? "").toLowerCase();
  return ci === "1" || ci === "true" || headless === "1" || headless === "true" || (process.env.OPENCLAW_SESSION ?? "") !== "";
}
async function promptText(question, input = process.stdin, output = process.stdout) {
  if (declaredHeadless() && input.isTTY) {
    throw new UsageError(`"${question.trim().replace(/:\s*$/, "")}" needs interactive input, but this session is declared headless (CI/SHIPFLOW_HEADLESS) — ` + "pass the value as a flag (e.g. --title/--tag).");
  }
  const rl = createInterface({ input, output });
  return new Promise((res, rej) => {
    let answered = false;
    rl.question(question, (a) => {
      answered = true;
      rl.close();
      res(a.trim());
    });
    rl.once("close", () => {
      if (!answered) {
        rej(new UsageError(`"${question.trim().replace(/:\s*$/, "")}" needs input, but stdin closed without an answer — ` + "pass the value as a flag (e.g. --title/--tag) in non-interactive sessions."));
      }
    });
  });
}
async function promptSelect(question, options) {
  console.log(question);
  options.forEach((o, i) => console.log(`  ${i + 1}. ${o}`));
  const ans = await promptText(`Choice (1-${options.length}): `);
  const n = parseInt(ans, 10);
  if (Number.isNaN(n) || n < 1 || n > options.length) {
    throw new Error(`Invalid choice: ${ans}`);
  }
  return n - 1;
}
async function promptYesNo(question, def = false) {
  const ans = (await promptText(`${question} ${def ? "[Y/n]" : "[y/N]"}: `)).toLowerCase();
  if (ans === "")
    return def;
  return ans === "y" || ans === "yes";
}
var init_prompts = __esm(() => {
  init_helpers();
});

// src/project.ts
import { execSync } from "node:child_process";
import { resolve } from "node:path";
function parseGitRemote(url) {
  let m = url.match(/^git@github\.com:([^/]+)\/([^/]+?)(?:\.git)?$/);
  if (m)
    return { owner: m[1], repo: m[2] };
  m = url.match(/^https?:\/\/github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/);
  if (m)
    return { owner: m[1], repo: m[2] };
  return null;
}
function getCwdRepoRoot() {
  try {
    return execSync("git rev-parse --show-toplevel", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return null;
  }
}
function getCwdRemote() {
  try {
    const url = execSync("git remote get-url origin", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return parseGitRemote(url);
  } catch {
    return null;
  }
}
function cwdRepoFullName() {
  const r = getCwdRemote();
  return r ? `${r.owner}/${r.repo}` : null;
}
async function resolveProject(client, creds, opts = {}) {
  const r = await resolveProjectDegradable(client, creds, opts);
  if (!r.project)
    throw new Error(r.cause ?? "ShipFlow project resolution failed");
  return r.project;
}
function noAnswerStatus(status) {
  return status >= 500 || status === 408 || status === 429;
}
function isDependencyUnavailable(e) {
  return e instanceof ApiError ? noAnswerStatus(e.status) : true;
}
function flattenCause(e, max = 300) {
  const one = (e instanceof Error ? e.message : String(e)).replace(/\s+/g, " ").trim();
  return one.length > max ? `${one.slice(0, max - 1)}…` : one;
}
async function resolveProjectDegradable(client, creds, opts = {}) {
  const root = getCwdRepoRoot();
  if (!root) {
    throw new Error("Not in a git repository.");
  }
  const remote = getCwdRemote();
  if (!remote) {
    throw new Error("origin remote is not a github.com URL.");
  }
  const repoFullName = `${remote.owner}/${remote.repo}`;
  const cacheKey = projectCacheKeyForRepoPath(resolve(root));
  const cache = loadProjectCache();
  const cached = cache[cacheKey];
  if (!opts.forceRefresh && cached && cached.tenantId === creds.tenantId && cached.org === creds.org) {
    return { repoFullName, project: { ...cached, repoFullName }, degraded: [], warning: null };
  }
  if (opts.forceRefresh && cache[cacheKey]) {
    delete cache[cacheKey];
    saveProjectCache(cache);
  }
  let lookup;
  try {
    lookup = await client.getRepoByFullName(creds.org, remote.owner, remote.repo);
  } catch (e) {
    if (!isDependencyUnavailable(e))
      throw e;
    const cause = flattenCause(e);
    return {
      repoFullName,
      project: null,
      degraded: [SHIPFLOW_API_DEP],
      warning: degradedProjectWarning(repoFullName, cause),
      cause
    };
  }
  if (!lookup.projects || lookup.projects.length === 0) {
    throw new Error(`Repo ${repoFullName} is not in any ShipFlow project. Run \`renaiss-shipflow init\`.`);
  }
  let chosen = lookup.projects[0];
  if (lookup.projects.length > 1) {
    const idx = await promptSelect(`Repo ${repoFullName} is in multiple ShipFlow projects. Pick one:`, lookup.projects.map((p) => p.name));
    chosen = lookup.projects[idx];
  }
  const staleId = opts.forceRefresh && cached && cached.tenantId === creds.tenantId && cached.org === creds.org ? cached.projectId : null;
  const entry = {
    projectId: chosen.id,
    projectName: chosen.name,
    org: creds.org,
    tenantId: creds.tenantId
  };
  cache[cacheKey] = entry;
  saveProjectCache(cache);
  const warning = staleId && staleId !== chosen.id ? staleProjectCacheWarning(repoFullName, staleId, chosen.id) : null;
  if (warning)
    console.error(warning);
  return {
    repoFullName,
    project: { ...entry, repoFullName },
    degraded: [],
    warning
  };
}
function isProjectNotFoundError(e) {
  if (!(e instanceof ApiError) || e.status !== 404)
    return false;
  if (e.code === "PROJECT_NOT_FOUND")
    return true;
  return /project not found/i.test(e.message);
}
async function refreshStaleProject(client, creds) {
  const before = loadProjectCache();
  const root = getCwdRepoRoot();
  const staleId = root ? before[projectCacheKeyForRepoPath(resolve(root))]?.projectId : undefined;
  const r = await resolveProjectDegradable(client, creds, { forceRefresh: true });
  if (!r.project)
    throw new Error(r.cause ?? "ShipFlow project resolution failed");
  if (staleId && staleId !== r.project.projectId && !r.warning) {
    const line = staleProjectCacheWarning(r.repoFullName, staleId, r.project.projectId);
    console.error(line);
  }
  return r.project;
}
function degradedProjectWarning(repoFullName, cause) {
  return `⚠️ WARNING ${SHIPFLOW_API_DEP} unavailable — ShipFlow project resolution NOT performed; ` + `repo ${repoFullName} read from the git remote, project-scoped steps (feature map, ShipFlow signals) skipped: ${cause}`;
}
function staleProjectCacheWarning(repoFullName, staleProjectId, newProjectId) {
  return `⚠️ WARNING stale project cache for ${repoFullName} — ${staleProjectId} → ${newProjectId}`;
}
function featureMapSkippedWarning(cause) {
  return `⚠️ WARNING ${SHIPFLOW_API_DEP} feature map unavailable — per-feature evidence coverage NOT checked; ` + `packet omits the coverage lines: ${cause}`;
}
function changedFilesUnavailableWarning(cause) {
  return `⚠️ WARNING ${GITHUB_REST_DEP} unavailable — PR changed-file list NOT read; ` + `scan attestation NOT verified (expected file count undetermined): ${cause}`;
}
function featureMapNotApplicableNote(target) {
  return `NOTE per-feature evidence coverage not applicable — no ShipFlow feature map covers ${target} ` + `(cross-repo --repo target); the coverage lines are omitted by design, not by failure.`;
}
function reviewThreadsUnavailableWarning(cause) {
  return `⚠️ WARNING ${GITHUB_GRAPHQL_DEP} unavailable — PR review threads NOT read; ` + `unresolved count NOT determined (the approve precondition could not be evaluated): ${cause}`;
}
function specUnavailableWarning(issueNumber, cause) {
  return `⚠️ WARNING ${GITHUB_GRAPHQL_DEP} unavailable — issue #${issueNumber} NOT read; ` + `the acceptance brief could not be loaded (it is unavailable, NOT absent): ${cause}`;
}
function specNotReadableIssueNote(issueNumber, repo) {
  return `NOTE #${issueNumber} is not a readable issue in ${repo} — no acceptance brief to load; ` + `GitHub answered about it, so nothing went dark (the link is stale or names a PR).`;
}
function triageUnavailableWarning(cause) {
  return `⚠️ WARNING ${SHIPFLOW_API_DEP} triage unavailable — ShipFlow context and relatedFiles NOT loaded: ${cause}`;
}
var SHIPFLOW_API_DEP = "shipflow-api", GITHUB_REST_DEP = "github-rest", GITHUB_GRAPHQL_DEP = "github-graphql", TRIAGE_UNAVAILABLE_MARKER = "⚠️ triage unavailable — ShipFlow context and relatedFiles NOT loaded";
var init_project = __esm(() => {
  init_config();
  init_client();
  init_prompts();
});

// src/output.ts
function resolveFormat(flags) {
  if (flags.json)
    return "json";
  if (flags.yaml)
    return "yaml";
  return "table";
}
function printJson(data, pretty = true) {
  console.log(pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data));
}
function toYamlString(data) {
  return toYaml(data, 0);
}
function printYaml(data) {
  console.log(toYamlString(data));
}
function isPlainSafe(s) {
  if (s === "")
    return false;
  if (/^\s|\s$/.test(s))
    return false;
  if (CONTROL_CHARS.test(s))
    return false;
  if (LEADING_INDICATOR.test(s))
    return false;
  if (/:(?:\s|$)/.test(s))
    return false;
  if (/\s#/.test(s))
    return false;
  if (NUMBER_LEAD_DASHED.test(s) || DOC_MARKER.test(s))
    return false;
  return !RESOLVES_NON_STRING.test(s);
}
function isBlockSafe(s) {
  if (CONTROL_CHARS_NO_LF.test(s))
    return false;
  if (s.startsWith(`
`) || s.endsWith(`

`))
    return false;
  return s.split(`
`).every((l) => l === "" || !/^\s|\s$/.test(l));
}
function doubleQuote(s) {
  const escaped = s.replace(/[\\"\u0000-\u001f\u007f\u0085\u2028\u2029]/g, (c) => {
    const mapped = DQ_ESCAPES[c];
    if (mapped)
      return mapped;
    const code = c.charCodeAt(0);
    return code <= 255 ? `\\x${code.toString(16).padStart(2, "0")}` : `\\u${code.toString(16).padStart(4, "0")}`;
  });
  return `"${escaped}"`;
}
function yamlScalar(value, prefix, { allowBlock = true } = {}) {
  if (isPlainSafe(value))
    return value;
  if (CONTROL_CHARS_NO_LF.test(value))
    return doubleQuote(value);
  if (value.includes(`
`)) {
    if (!allowBlock || !isBlockSafe(value))
      return doubleQuote(value);
    const clip = value.endsWith(`
`);
    const body = clip ? value.slice(0, -1) : value;
    const header = clip ? "|" : "|-";
    const indented = body.split(`
`).map((l) => l === "" ? "" : prefix + "  " + l);
    return `${header}
${indented.join(`
`)}`;
  }
  return `'${value.replace(/'/g, "''")}'`;
}
function yamlKey(k) {
  return yamlScalar(k, "", { allowBlock: false });
}
function toYaml(value, indent) {
  const prefix = "  ".repeat(indent);
  if (value === null || value === undefined)
    return "null";
  if (typeof value === "string")
    return yamlScalar(value, prefix);
  if (typeof value === "number") {
    if (Number.isNaN(value))
      return ".nan";
    if (value === Infinity)
      return ".inf";
    if (value === -Infinity)
      return "-.inf";
    return String(value);
  }
  if (typeof value === "boolean")
    return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0)
      return "[]";
    return value.map((item) => {
      const inner = toYaml(item, indent + 1);
      if (typeof item === "object" && item !== null && !Array.isArray(item)) {
        const lines = inner.split(`
`);
        return `${prefix}- ${lines[0]}
${lines.slice(1).map((l) => prefix + "  " + l).join(`
`)}`;
      }
      if (Array.isArray(item) && item.length > 0) {
        const childPrefix = "  ".repeat(indent + 1);
        const compact = inner.startsWith(childPrefix) ? inner.slice(childPrefix.length) : inner;
        return `${prefix}- ${compact}`;
      }
      return `${prefix}- ${inner}`;
    }).join(`
`);
  }
  if (typeof value === "object") {
    const entries = Object.entries(value);
    if (entries.length === 0)
      return "{}";
    return entries.map(([k, v]) => {
      const key = yamlKey(k);
      const inner = toYaml(v, indent + 1);
      if (typeof v === "object" && v !== null && !isEmptyCollection(v)) {
        return `${prefix}${key}:
${inner}`;
      }
      return `${prefix}${key}: ${inner}`;
    }).join(`
`);
  }
  return String(value);
}
function isEmptyCollection(value) {
  return Array.isArray(value) ? value.length === 0 : Object.keys(value).length === 0;
}
function printTable(headers, rows) {
  const widths = headers.map((h, i) => Math.max(h.length, ...rows.map((r) => (r[i] || "").length)));
  const sep = widths.map((w) => "-".repeat(w + 2)).join("+");
  const formatRow = (row) => row.map((cell, i) => ` ${(cell || "").padEnd(widths[i])} `).join("|");
  console.log(formatRow(headers));
  console.log(sep);
  rows.forEach((row) => console.log(formatRow(row)));
}
function formatOutput(format, data, tableFormatter, { prettyJson = true } = {}) {
  switch (format) {
    case "json":
      printJson(data, prettyJson);
      break;
    case "yaml":
      printYaml(data);
      break;
    case "table":
      tableFormatter();
      break;
  }
}
function emit(opts, jsonValue, humanPrint, { pretty = false } = {}) {
  formatOutput(resolveFormat(opts), jsonValue, humanPrint, { prettyJson: pretty });
}
var RESOLVES_NON_STRING, LEADING_INDICATOR, NUMBER_LEAD_DASHED, DOC_MARKER, CONTROL_CHARS, CONTROL_CHARS_NO_LF, DQ_ESCAPES;
var init_output = __esm(() => {
  RESOLVES_NON_STRING = /^(?:~|null|true|false|yes|no|on|off|y|n|[-+]?\.(?:inf|nan)|[-+]?0[xXoObB][0-9a-fA-F_]+|[-+]?(?:\d[\d_]*(?::[0-5]?\d)+(?:\.\d*)?|(?:\d[\d_]*(?:\.\d*)?|\.\d+)(?:[eE][-+]?\d+)?))$/i;
  LEADING_INDICATOR = /^[-?:,[\]{}#&*!|>'"%@`]/;
  NUMBER_LEAD_DASHED = /^[+.]?\d.*-/;
  DOC_MARKER = /(?:---|\.\.\.)(?:\s|$)/;
  CONTROL_CHARS = /[\u0000-\u001f\u007f\u0085\u2028\u2029]/;
  CONTROL_CHARS_NO_LF = /[\u0000-\u0009\u000b-\u001f\u007f\u0085\u2028\u2029]/;
  DQ_ESCAPES = {
    "\\": "\\\\",
    '"': "\\\"",
    "\n": "\\n",
    "\t": "\\t",
    "\r": "\\r"
  };
});

// src/sh.ts
import { execSync as execSync2, spawnSync } from "node:child_process";
function shellQuote(s) {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}
var EXEC_TIMEOUT_MS = 120000, EXEC_MAX_BUFFER, withDefaults = (options) => ({ timeout: EXEC_TIMEOUT_MS, maxBuffer: EXEC_MAX_BUFFER, ...options }), execImpl, spawnImpl, _exec = (cmd, options) => execImpl(cmd, withDefaults(options)), _spawn = (cmd, args, options) => spawnImpl(cmd, args ?? [], withDefaults(options));
var init_sh = __esm(() => {
  EXEC_MAX_BUFFER = 16 * 1024 * 1024;
  execImpl = execSync2;
  spawnImpl = spawnSync;
});

// src/provenance.ts
function renderProvenanceMarker(surface = PROVENANCE_SURFACE_CLI) {
  const s = surface.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "") || PROVENANCE_SURFACE_CLI;
  return `${SHIPFLOW_CONTRACT.markers.by} surface=${s} -->`;
}
function stampProvenance(body, surface = PROVENANCE_SURFACE_CLI) {
  if (!body.trim() || body.includes(SHIPFLOW_CONTRACT.markers.markerPrefix))
    return body;
  return `${body.replace(/\n+$/, "")}

<sub>${SHIPFLOW_CONTRACT.markers.provenanceFooter}</sub>
${renderProvenanceMarker(surface)}`;
}
var PROVENANCE_SURFACE_CLI = "cli";
var init_provenance = __esm(() => {
  init_shipflow_contract_data();
});

// src/gh.ts
function ghInstalled() {
  try {
    _exec("command -v gh", { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
function ghAuthStatus() {
  try {
    _exec("gh auth status", { stdio: "ignore" });
    return "logged-in";
  } catch {
    return "logged-out";
  }
}
function ghAuthToken() {
  return _exec("gh auth token").toString().trim();
}
function ghAuthLogin() {
  const r = _spawn("gh", ["auth", "login"], { stdio: "inherit" });
  return r.status === 0;
}
function ghIssueView(repo, number) {
  const out = _exec(`gh issue view ${number} --repo ${shellQuote(repo)} --json ${FIELDS}`).toString();
  return JSON.parse(out);
}
function classifyIssueReadFailure(e) {
  const parts = [
    e instanceof Error ? e.message : String(e),
    String(e?.stderr ?? ""),
    String(e?.stdout ?? "")
  ];
  const text = parts.join(`
`);
  return ISSUE_READ_ANSWERED_PATTERNS.some((re) => re.test(text)) ? "not-an-issue" : "unavailable";
}
function ghIssueOrPrState(repo, number) {
  try {
    const out = _exec(`gh api ${shellQuote(`repos/${repo}/issues/${number}`)} --jq .state`).toString().trim();
    return out === "open" || out === "closed" ? out : null;
  } catch {
    return null;
  }
}
function ghIssueCreate(repo, title, body, labels = []) {
  ghEnsureLabel(repo, VIA_SHIPFLOW_LABEL, undefined, "Created by ShipFlow (agent-filed, not human-filed)");
  const allLabels = labels.includes(VIA_SHIPFLOW_LABEL) ? labels : [...labels, VIA_SHIPFLOW_LABEL];
  const labelFlags = allLabels.map((l) => `--label ${shellQuote(l)}`).join(" ");
  const bodyWithMarker = body.includes(SHIPFLOW_TRIAGED_MARKER) ? body : `${body.replace(/\n+$/, "")}

<sub>\uD83E\uDD16 Filed via ShipFlow</sub>
${SHIPFLOW_TRIAGED_MARKER}`;
  const out = _exec(`gh issue create --repo ${shellQuote(repo)} --title ${shellQuote(title)} --body ${shellQuote(bodyWithMarker)} ${labelFlags}`).toString();
  const url = out.split(`
`).map((s) => s.trim()).filter(Boolean).reverse().find((l) => l.startsWith("http")) ?? out.trim();
  const number = parseInt(url.split("/").pop() || "0", 10);
  return { url, number };
}
function ghIssueEditBody(repo, number, body) {
  _exec(`gh issue edit ${number} --repo ${shellQuote(repo)} --body ${shellQuote(body)}`, { stdio: "ignore" });
}
function ghIssueAddAssignees(repo, number, logins) {
  if (!logins.length)
    return;
  const flags = logins.map((a) => `--add-assignee ${shellQuote(a)}`).join(" ");
  _exec(`gh issue edit ${number} --repo ${shellQuote(repo)} ${flags}`);
}
function ghIssueAssignees(repo, number) {
  const out = _exec(`gh issue view ${number} --repo ${shellQuote(repo)} --json assignees`).toString();
  const parsed = JSON.parse(out);
  return (parsed.assignees ?? []).map((a) => String(a.login ?? "")).filter(Boolean);
}
function assertResolvedFilter(value, flag, command) {
  if (value !== undefined && value.trim() === "") {
    throw new Error(`${command}: ${flag} resolved to an empty value — refusing to drop the filter and list the whole repo (check \`gh auth status\`)`);
  }
}
function ghIssueList(repo, state = "open", limit = 30, assignee, label) {
  assertResolvedFilter(assignee, "--assignee", "gh issue list");
  assertResolvedFilter(label, "--label", "gh issue list");
  const assigneeArg = assignee ? ` --assignee ${shellQuote(assignee)}` : "";
  const labelArg = label ? ` --label ${shellQuote(label)}` : "";
  const out = _exec(`gh issue list --repo ${shellQuote(repo)} --state ${state} --limit ${limit}${assigneeArg}${labelArg} --json ${FIELDS}`).toString();
  return JSON.parse(out);
}
function ghIssueListFiltered(repo, f = {}) {
  const parts = [
    "gh issue list",
    `--repo ${shellQuote(repo)}`,
    `--state ${shellQuote(f.state ?? "open")}`,
    `--limit ${f.limit ?? 1000}`,
    `--json ${DETAIL_FIELDS}`
  ];
  assertResolvedFilter(f.assignee, "--assignee", "gh issue list");
  for (const l of f.labels ?? [])
    parts.push(`--label ${shellQuote(l)}`);
  if (f.assignee)
    parts.push(`--assignee ${shellQuote(f.assignee)}`);
  if (f.author)
    parts.push(`--author ${shellQuote(f.author)}`);
  if (f.mention)
    parts.push(`--mention ${shellQuote(f.mention)}`);
  if (f.milestone)
    parts.push(`--milestone ${shellQuote(f.milestone)}`);
  if (f.search)
    parts.push(`--search ${shellQuote(f.search)}`);
  const out = _exec(parts.join(" ")).toString();
  return JSON.parse(out);
}
function ghPRCreate(args) {
  const parts = ["gh pr create", `--repo ${shellQuote(args.repo)}`, `--body ${shellQuote(args.body)}`];
  if (args.title)
    parts.push(`--title ${shellQuote(args.title)}`);
  if (args.base)
    parts.push(`--base ${shellQuote(args.base)}`);
  if (args.head)
    parts.push(`--head ${shellQuote(args.head)}`);
  if (args.draft)
    parts.push(`--draft`);
  const out = _exec(parts.join(" ")).toString().trim();
  const number = parseInt(out.split("/").pop() || "0", 10);
  return { url: out, number };
}
function ghPREditBody(repo, number, body) {
  _exec(`gh pr edit ${number} --repo ${shellQuote(repo)} --body ${shellQuote(body)}`, { stdio: "ignore" });
}
function ghPRListMatchable(repo, limit = 100) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --state open --limit ${limit} --json ${MATCHABLE_PR_FIELDS}`).toString().trim();
  if (!out)
    return [];
  return JSON.parse(out);
}
function ghRepoMergeMethods(repo) {
  try {
    const out = _exec(`gh repo view ${shellQuote(repo)} --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed`).toString();
    const p = JSON.parse(out);
    return { squash: p.squashMergeAllowed !== false, merge: p.mergeCommitAllowed !== false, rebase: p.rebaseMergeAllowed !== false };
  } catch {
    return { squash: true, merge: true, rebase: true };
  }
}
function chooseMergeMethod(preferred, allowed) {
  if (allowed[preferred])
    return preferred;
  for (const m of ["squash", "merge", "rebase"]) {
    if (allowed[m])
      return m;
  }
  return preferred;
}
function ghOwnOpenPRs(repo, author) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --author ${shellQuote(author)} --state open --limit 100 --json number,isDraft`).toString();
  return JSON.parse(out);
}
function ghPRCheckLines(repo, number) {
  try {
    return _exec(`gh pr checks ${number} --repo ${shellQuote(repo)}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().split(`
`).filter((l) => l.trim() !== "");
  } catch (e) {
    const out = e.stdout?.toString() ?? "";
    return out.split(`
`).filter((l) => l.trim() !== "");
  }
}
function isHeadCommitMismatch(err) {
  return err instanceof HeadCommitMismatchError || !!err && typeof err === "object" && err.code === "head_commit_mismatch";
}
function looksLikeHeadCommitMismatch(err) {
  const e = err;
  const blob = [
    e?.message ?? "",
    typeof e?.stderr === "string" ? e.stderr : e?.stderr?.toString?.() ?? "",
    typeof e?.stdout === "string" ? e.stdout : e?.stdout?.toString?.() ?? ""
  ].join(`
`).toLowerCase();
  return blob.includes("head branch was modified") || blob.includes("match-head-commit") || blob.includes("head oid did not match") || blob.includes("expected head") && blob.includes("match");
}
function ghPRMerge(repo, number, mode = "squash", deleteBranch = true, matchHeadCommit) {
  const method = chooseMergeMethod(mode, ghRepoMergeMethods(repo));
  if (method !== mode)
    console.error(`ℹ️  repo disallows --${mode}; merging with --${method} (issue #494)`);
  const flags = [`--${method}`];
  if (deleteBranch)
    flags.push("--delete-branch");
  const pinned = matchHeadCommit?.trim();
  if (pinned)
    flags.push(`--match-head-commit ${shellQuote(pinned)}`);
  try {
    _exec(`gh pr merge ${number} --repo ${shellQuote(repo)} ${flags.join(" ")}`, { stdio: "inherit" });
  } catch (err) {
    if (pinned && looksLikeHeadCommitMismatch(err)) {
      throw new HeadCommitMismatchError(pinned, err?.message);
    }
    throw err;
  }
  const view = _exec(`gh pr view ${number} --repo ${shellQuote(repo)} --json mergeCommit,headRefName`).toString();
  const parsed = JSON.parse(view);
  return { mergedSha: parsed.mergeCommit?.oid ?? "", headBranch: parsed.headRefName ?? "" };
}
function ghPRListMine(repo, limit = 30) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --author @me --state open --limit ${limit} --json ${PR_FIELDS}`).toString();
  return JSON.parse(out);
}
function ghPRListMineMerged(repo, limit = 100) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --author @me --state merged --limit ${limit} --json ${PR_FIELDS}`).toString();
  return JSON.parse(out);
}
function ghGraphQL(repo, query, n, cursor) {
  const [owner, name] = repo.split("/");
  const cmd = `gh api graphql -f query=${shellQuote(query)} -f o=${shellQuote(owner)} -f r=${shellQuote(name)} -F n=${n}` + (cursor ? ` -f c=${shellQuote(cursor)}` : "");
  const payload = JSON.parse(_exec(cmd).toString());
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    throw new Error(`GraphQL error: ${payload.errors.map((e) => e?.message ?? "unknown").join("; ")}`);
  }
  return payload?.data;
}
function issueConnectionFilterBy(assignee, label) {
  const parts = [];
  if (assignee)
    parts.push(`assignee:${JSON.stringify(assignee)}`);
  if (label)
    parts.push(`labels:[${JSON.stringify(label)}]`);
  return parts.length ? `,filterBy:{${parts.join(",")}}` : "";
}
function ghAuthorAssociations(repo, connection, limit, filters) {
  const assoc = new Map;
  let remaining = Math.max(0, Math.trunc(limit));
  let after;
  const filterBy = connection === "issues" ? issueConnectionFilterBy(filters?.assignee, filters?.label) : "";
  while (remaining > 0) {
    const page = Math.min(remaining, GH_GRAPHQL_PAGE_MAX);
    const q = "query($o:String!,$r:String!,$n:Int!,$c:String){repository(owner:$o,name:$r){" + `${connection}(states:OPEN,first:$n,after:$c,orderBy:{field:CREATED_AT,direction:DESC}${filterBy})` + "{pageInfo{hasNextPage endCursor}nodes{number authorAssociation}}}}";
    const data = ghGraphQL(repo, q, page, after);
    const conn = data?.repository?.[connection];
    if (!conn)
      throw new Error(`GraphQL returned no ${connection} connection for ${repo} (repository null or unreadable)`);
    const nodes = conn.nodes ?? [];
    for (const n of nodes) {
      if (typeof n.number === "number")
        assoc.set(n.number, String(n.authorAssociation ?? ""));
    }
    remaining -= nodes.length;
    after = conn.pageInfo?.endCursor ?? undefined;
    if (!conn.pageInfo?.hasNextPage || !after || nodes.length === 0)
      break;
  }
  return assoc;
}
function ghPRAuthorAssociations(repo, limit = 50) {
  return ghAuthorAssociations(repo, "pullRequests", limit);
}
function ghIssueAuthorAssociations(repo, limit = 200, assignee, label) {
  assertResolvedFilter(assignee, "--assignee", "gh issue list");
  assertResolvedFilter(label, "--label", "gh issue list");
  return ghAuthorAssociations(repo, "issues", limit, { assignee, label });
}
function ghIssueAuthorAssociation(repo, number) {
  const q = "query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){issue(number:$n){authorAssociation}}}";
  const data = ghGraphQL(repo, q, number);
  const issue = data?.repository?.issue;
  if (!issue)
    throw new Error(`GraphQL returned no issue ${repo}#${number} (repository null or unreadable)`);
  return String(issue.authorAssociation ?? "");
}
function ghIssueListWithAssociations(repo, limit = 200, assignee, label) {
  const issues = ghIssueList(repo, "open", limit, assignee, label);
  const listFilterSet = Boolean(assignee || label);
  let assoc;
  try {
    assoc = ghIssueAuthorAssociations(repo, limit, assignee, label);
  } catch (e) {
    console.error(`⚠️  issue authorAssociation lookup failed (${String(e.message ?? e).split(`
`)[0]}) — ` + `all ${issues.length} open issue(s) report as association-unknown and stay gated for THIS pass only; ` + `no ${SHIPFLOW_CONTRACT.labels.names.needsReporterApproval} label will be written.`);
    for (const i of issues)
      i.associationLookupFailed = true;
    return issues;
  }
  let uncovered = 0;
  const toFill = [];
  for (const i of issues) {
    const a = assoc.get(i.number);
    if (a === undefined) {
      if (listFilterSet) {
        toFill.push(i);
        continue;
      }
      i.associationLookupFailed = true;
      uncovered++;
      continue;
    }
    i.authorAssociation = a;
  }
  for (const i of toFill) {
    try {
      i.authorAssociation = ghIssueAuthorAssociation(repo, i.number);
    } catch {
      i.associationLookupFailed = true;
      uncovered++;
    }
  }
  if (uncovered > 0) {
    console.error(`⚠️  ${uncovered} of ${issues.length} open issue(s) fell outside the authorAssociation window — ` + "they report as association-unknown and stay gated for THIS pass only; no label will be written.");
  }
  return issues;
}
function ghPRListAll(repo, limit = 50) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --state open --limit ${limit} --json ${PR_FIELDS}`).toString();
  const prs = JSON.parse(out);
  let assoc;
  try {
    assoc = ghPRAuthorAssociations(repo, limit);
  } catch (e) {
    console.error(`⚠️  authorAssociation lookup failed (${String(e.message ?? e).split(`
`)[0]}) — ` + `every foreign head reports as association-unknown and stays untrusted this tick.`);
    return prs.map((p) => ({ ...p, associationLookupFailed: true }));
  }
  return prs.map((p) => ({ ...p, authorAssociation: assoc.get(p.number) }));
}
function ghUser() {
  const out = _exec("gh api user").toString();
  const u = JSON.parse(out);
  return { login: String(u.login ?? ""), id: Number(u.id ?? 0), name: String(u.name ?? "") || String(u.login ?? ""), email: String(u.email ?? "") };
}
function ghMatchedEmail(u) {
  return u.email || `${u.id}+${u.login}@users.noreply.github.com`;
}
function ghCurrentLogin() {
  try {
    return _exec("gh api user --jq .login").toString().trim();
  } catch {
    return "";
  }
}
function ghIssueListByLabel(repo, label, limit = 30) {
  const out = _exec(`gh issue list --repo ${shellQuote(repo)} --state open --label ${shellQuote(label)} --limit ${limit} --json ${LIST_BY_LABEL_FIELDS}`).toString();
  return JSON.parse(out);
}
function ghOpenPRClosingIssues(repo) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --state open --limit 100 --json body,closingIssuesReferences`).toString();
  const prs = JSON.parse(out);
  return new Set(prs.flatMap((p) => linkedIssueNumbers(p)));
}
function ghMergedPartOfParents(repo) {
  try {
    const out = _exec(`gh pr list --repo ${shellQuote(repo)} --state merged --limit 200 --json body`).toString();
    const prs = JSON.parse(out);
    const parents = new Set;
    for (const pr of prs) {
      for (const n of partOfIssueNumbers(pr.body))
        parents.add(n);
    }
    return parents;
  } catch {
    return new Set;
  }
}
function ghPRDiffText(repo, number) {
  return _exec(`gh pr diff ${number} --repo ${shellQuote(repo)}`, { maxBuffer: 32 * 1024 * 1024 }).toString();
}
function ghPRChangedFiles(repo, number) {
  const out = _exec(`gh api --paginate repos/${shellQuote(repo)}/pulls/${number}/files --jq ${shellQuote(".[].filename")}`, { maxBuffer: 32 * 1024 * 1024 }).toString();
  return out.split(`
`).map((l) => l.trim()).filter(Boolean);
}
function ghPRReviewVerdicts(repo, number) {
  const jq = ".[] | {login: .user.login, userType: .user.type, state: .state, commitId: .commit_id, submittedAt: .submitted_at}";
  const out = _exec(`gh api --paginate repos/${shellQuote(repo)}/pulls/${number}/reviews --jq ${shellQuote(jq)}`, { maxBuffer: 32 * 1024 * 1024 }).toString();
  return out.split(`
`).map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));
}
function ghCollaboratorRole(repo, login) {
  try {
    const out = _exec(`gh api repos/${shellQuote(repo)}/collaborators/${shellQuote(encodeURIComponent(login))}/permission --jq ${shellQuote("{permission: .permission, roleName: .role_name}")}`, { stdio: ["ignore", "pipe", "pipe"] }).toString();
    const parsed = JSON.parse(out);
    return {
      permission: typeof parsed.permission === "string" ? parsed.permission : "none",
      roleName: typeof parsed.roleName === "string" ? parsed.roleName : ""
    };
  } catch (e) {
    const err = e;
    if (/HTTP 404|\bNot Found\b/i.test(`${String(err.stderr ?? "")}
${err.message ?? ""}`)) {
      return { permission: "none", roleName: "" };
    }
    throw e;
  }
}
function ghBlobTexts(repo, expressions) {
  if (expressions.length === 0)
    return [];
  const [owner, name] = repo.split("/");
  const vars = expressions.map((_, i) => `$e${i}:String!`).join(",");
  const fields = expressions.map((_, i) => `f${i}:object(expression:$e${i}){... on Blob{text}}`).join(" ");
  const query = `query($o:String!,$r:String!,${vars}){repository(owner:$o,name:$r){${fields}}}`;
  const cmd = `gh api graphql -f query=${shellQuote(query)} -f o=${shellQuote(owner)} -f r=${shellQuote(name)} ` + expressions.map((e, i) => `-f e${i}=${shellQuote(e)}`).join(" ");
  const payload = JSON.parse(_exec(cmd).toString());
  if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
    throw new Error(`GraphQL error: ${payload.errors.map((e) => e?.message ?? "unknown").join("; ")}`);
  }
  const node = payload?.data?.repository;
  if (!node)
    throw new Error(`GraphQL returned no repository for ${repo}`);
  return expressions.map((_, i) => node[`f${i}`]?.text).filter((t) => typeof t === "string");
}
function ghPRMergedByHead(repo, branch) {
  const out = _exec(`gh pr list --repo ${shellQuote(repo)} --head ${shellQuote(branch)} --state merged --limit 1 --json number,headRefOid`).toString();
  const rows = JSON.parse(out);
  const pr = rows[0];
  return pr && typeof pr.number === "number" && typeof pr.headRefOid === "string" ? { number: pr.number, headRefOid: pr.headRefOid } : null;
}
function ghCompareHead(repo, pr) {
  const baseOwner = repo.split("/")[0] ?? "";
  const headOwner = pr.headRepositoryOwner?.login;
  const crossRepo = pr.isCrossRepository === true || headOwner != null && headOwner.toLowerCase() !== baseOwner.toLowerCase();
  if (!crossRepo)
    return pr.headRefName;
  return headOwner ? `${headOwner}:${pr.headRefName}` : null;
}
function ghPRFreshness(repo, pr) {
  const base = pr.baseRefName;
  if (!base)
    return { behindBy: null, unresolvable: true };
  const head = ghCompareHead(repo, pr);
  if (head === null)
    return { behindBy: null, unresolvable: true };
  try {
    const out = _exec(`gh api repos/${shellQuote(repo)}/compare/${shellQuote(base)}...${shellQuote(head)} -q .behind_by`, { stdio: ["ignore", "pipe", "pipe"] }).toString().trim();
    const n = parseInt(out, 10);
    return Number.isNaN(n) ? { behindBy: null } : { behindBy: n };
  } catch (e) {
    const err = e;
    const detail = `${String(err.stderr ?? "")}
${err.message ?? ""}`;
    return /HTTP 404|\bNot Found\b/i.test(detail) ? { behindBy: null, unresolvable: true } : { behindBy: null };
  }
}
function ghPRLastHeadAt(repo, number) {
  const q = "query($o:String!,$r:String!,$n:Int!){repository(owner:$o,name:$r){pullRequest(number:$n){" + "commits(last:1){nodes{commit{committedDate}}}}}}";
  const data = ghGraphQL(repo, q, number);
  const date = data?.repository?.pullRequest?.commits?.nodes?.[0]?.commit?.committedDate;
  if (typeof date !== "string" || date.trim() === "" || Number.isNaN(Date.parse(date))) {
    throw new Error(`GraphQL returned no last-head committedDate for ${repo}#${number}`);
  }
  return date;
}
function ghPRView(repo, number) {
  const out = _exec(`gh pr view ${number} --repo ${shellQuote(repo)} --json ${PR_FIELDS}`).toString();
  return JSON.parse(out);
}
function ghPRReviewsView(repo, number) {
  const out = _exec(`gh pr view ${number} --repo ${shellQuote(repo)} --json state,headRefOid,reviews`, { stdio: ["ignore", "pipe", "ignore"] }).toString();
  return JSON.parse(out);
}
function ghPRMonitorView(repo, number) {
  const out = _exec(`gh pr view ${number} --repo ${shellQuote(repo)} --json ${MONITOR_PR_FIELDS}`).toString();
  return JSON.parse(out);
}
function ghPRHeadOid(repo, number) {
  try {
    const out = _exec(`gh pr view ${number} --repo ${shellQuote(repo)} --json headRefOid`).toString();
    const parsed = JSON.parse(out);
    return typeof parsed.headRefOid === "string" && parsed.headRefOid.trim() !== "" ? parsed.headRefOid.trim() : null;
  } catch {
    return null;
  }
}
function labelColorFor(name) {
  if (Object.prototype.hasOwnProperty.call(LABEL_COLORS, name))
    return LABEL_COLORS[name];
  for (const [prefix, c] of Object.entries(LABEL_PREFIX_COLORS)) {
    if (name.startsWith(prefix))
      return c;
  }
  return;
}
function ghEnsureLabel(repo, name, color, description = "") {
  const resolved = color ?? labelColorFor(name);
  const force = resolved !== undefined;
  try {
    _exec(`gh label create ${shellQuote(name)} --repo ${shellQuote(repo)} --color ${shellQuote(resolved ?? "ededed")} --description ${shellQuote(description)}${force ? " --force" : ""}`, { stdio: "ignore" });
  } catch {}
}
function ghIssueAddLabels(repo, number, labels) {
  if (!labels.length)
    return;
  const flags = labels.map((l) => `--add-label ${shellQuote(l)}`).join(" ");
  _exec(`gh issue edit ${number} --repo ${shellQuote(repo)} ${flags}`, { stdio: "ignore" });
}
function ghIssueRemoveLabel(repo, number, label) {
  try {
    _exec(`gh issue edit ${number} --repo ${shellQuote(repo)} --remove-label ${shellQuote(label)}`, { stdio: "ignore" });
  } catch {}
}
function ghIssueComment(repo, number, body) {
  _exec(`gh issue comment ${number} --repo ${shellQuote(repo)} --body ${shellQuote(stampProvenance(body))}`, { stdio: "ignore" });
}
function ghLabelRemovals(repo, number, label) {
  return ghIssueTimelineSignals(repo, number, label).removals;
}
function ghIssueTimelineSignals(repo, number, label) {
  const signals = { removals: [], renamedAt: [] };
  try {
    const [owner, name] = repo.split("/");
    const path = `repos/${owner}/${name}/issues/${number}/timeline`;
    const q = '.[] | select(.event=="unlabeled" or .event=="renamed") | [.event, (.label.name // ""), (.actor.login // ""), (.actor.type // ""), (.created_at // "")] | @tsv';
    const out = _exec(`gh api ${shellQuote(path)} --paginate -q ${shellQuote(q)}`).toString();
    for (const line of out.split(`
`)) {
      const c = line.split("\t");
      const event = (c[0] ?? "").trim();
      if (event === "renamed") {
        signals.renamedAt.push((c[4] ?? "").trim());
        continue;
      }
      if (event !== "unlabeled" || c[1] !== label)
        continue;
      const actor = (c[2] ?? "").trim();
      const type = (c[3] ?? "").trim().toLowerCase();
      signals.removals.push({
        actor,
        actorIsBot: type === "bot" || actor.endsWith("[bot]"),
        actorKnown: actor !== "",
        createdAt: (c[4] ?? "").trim()
      });
    }
    return signals;
  } catch {
    return { removals: [], renamedAt: [] };
  }
}
function ghIntentGateAuditCandidates(repo, number) {
  try {
    const [owner, name] = repo.split("/");
    const path = `repos/${owner}/${name}/issues/${number}/comments`;
    const q = '.[] | {body: (.body // ""), authorLogin: (.user.login // ""), ' + 'authorAssociation: (.author_association // ""), ' + 'authorIsBot: ((.user.type // "") == "Bot"), ' + 'createdAt: (.created_at // "")} | @json';
    const out = _exec(`gh api ${shellQuote(path)} --paginate -q ${shellQuote(q)}`).toString();
    return out.split(`
`).map((l) => l.trim()).filter((l) => l !== "").map((l) => JSON.parse(l));
  } catch {
    return [];
  }
}
function ghIssueBodyRevisions(repo, number) {
  const q = "query($o:String!,$r:String!,$n:Int!,$c:String){viewer{login} repository(owner:$o,name:$r){issue(number:$n){" + "lastEditedAt userContentEdits(first:100,after:$c){totalCount pageInfo{hasNextPage endCursor} " + "nodes{editedAt deletedAt editor{__typename login} diff}}}}}";
  const where = `${repo}#${number}`;
  const newestFirst = [];
  let viewerLogin = "";
  let total = null;
  let lastEditedAt = null;
  let cursor;
  for (let page = 0;; page++) {
    if (page >= BODY_REVISION_PAGE_CAP)
      throw new Error(`edit history of ${where} exceeds ${BODY_REVISION_PAGE_CAP} pages`);
    const data = ghGraphQL(repo, q, number, cursor);
    const issue = data?.repository?.issue;
    if (!issue)
      throw new Error(`GraphQL returned no issue ${where} (repository null or unreadable)`);
    const conn = issue.userContentEdits;
    if (!conn || !Array.isArray(conn.nodes) || typeof conn.totalCount !== "number") {
      throw new Error(`edit history of ${where} unreadable (no userContentEdits connection)`);
    }
    viewerLogin = String(data?.viewer?.login ?? "").trim();
    if (!viewerLogin)
      throw new Error(`GraphQL returned no viewer login while reading ${where}`);
    if (total === null) {
      total = conn.totalCount;
      lastEditedAt = issue.lastEditedAt ? String(issue.lastEditedAt) : null;
    } else if (conn.totalCount !== total) {
      throw new Error(`edit history of ${where} changed while paging (${total} → ${conn.totalCount})`);
    }
    for (const node of conn.nodes) {
      if (!node || typeof node !== "object")
        throw new Error(`edit history of ${where} has an unreadable revision`);
      newestFirst.push({
        editedAt: String(node.editedAt ?? "").trim(),
        editor: node.editor?.__typename === "User" ? String(node.editor.login ?? "").trim() : "",
        body: node.deletedAt || typeof node.diff !== "string" ? null : node.diff
      });
    }
    if (!conn.pageInfo?.hasNextPage)
      break;
    cursor = conn.pageInfo.endCursor ? String(conn.pageInfo.endCursor) : undefined;
    if (!cursor)
      throw new Error(`edit history of ${where} has a next page but no cursor`);
  }
  if (newestFirst.length !== total) {
    throw new Error(`edit history of ${where} incomplete (read ${newestFirst.length} of ${total})`);
  }
  if (newestFirst.length === 0 !== (lastEditedAt === null)) {
    throw new Error(`edit history of ${where} disagrees with lastEditedAt (${newestFirst.length} revisions, lastEditedAt ${lastEditedAt})`);
  }
  if (lastEditedAt !== null && Date.parse(newestFirst[0].editedAt) !== Date.parse(lastEditedAt)) {
    throw new Error(`edit history of ${where} lags lastEditedAt (newest ${newestFirst[0].editedAt || "undated"}, lastEditedAt ${lastEditedAt})`);
  }
  return { viewerLogin, revisions: newestFirst.reverse() };
}
function ghIntentGateAuditCount(repo, number) {
  try {
    const trusted = resolveIntentGateAuditAuthorSlug();
    const candidates = ghIntentGateAuditCandidates(repo, number);
    const accepted = candidates.filter((c) => isIntentGateAuditComment(c, trusted.slug));
    for (const c of candidates) {
      if (c.authorIsBot === true && intentGateAuditLineAnchored(c.body) && !isIntentGateAuditComment(c, trusted.slug)) {
        console.warn(`⚠️  intent-gate audit comment from bot '${c.authorLogin}' ignored — ` + `only '${trusted.slug}' is trusted to record a clearance ` + `(source: ${trusted.source}` + (trusted.rejected ? `; refused malformed ${trusted.rejected}` : "") + `; contract default intentGate.auditAuthorSlug=` + `'${SHIPFLOW_CONTRACT.intentGate.auditAuthorSlug}'). ` + `If that bot IS your deployment's ShipFlow App, set GITHUB_APP_SLUG ` + `(or \`renaiss-shipflow config set app-slug <slug>\`) to its slug.`);
      }
    }
    return accepted.length;
  } catch {
    return 0;
  }
}
function ghIntentGateLastClearedAt(repo, number) {
  try {
    const trusted = resolveIntentGateAuditAuthorSlug();
    let bestMs = -Infinity;
    let best;
    for (const c of ghIntentGateAuditCandidates(repo, number)) {
      if (!isIntentGateAuditComment(c, trusted.slug))
        continue;
      const t = Date.parse(c.createdAt ?? "");
      if (Number.isNaN(t) || t <= bestMs)
        continue;
      bestMs = t;
      best = c.createdAt;
    }
    return best;
  } catch {
    return;
  }
}
function ghIntentGateClearance(repo, number, label) {
  return {
    auditComments: ghIntentGateAuditCount(repo, number),
    removals: ghLabelRemovals(repo, number, label)
  };
}
function ghIntakeGateAuditCount(repo, number) {
  try {
    const trusted = resolveIntentGateAuditAuthorSlug();
    return ghIntentGateAuditCandidates(repo, number).filter((c) => isIntakeGateAuditComment(c, trusted.slug)).length;
  } catch {
    return 0;
  }
}
function ghIntakeTrustedAttestation(repo, number) {
  try {
    const trusted = resolveIntentGateAuditAuthorSlug();
    for (const c of ghIntentGateAuditCandidates(repo, number)) {
      const a = parseIntakeTrustedAttestation(c, trusted.slug);
      if (a)
        return a;
    }
    return null;
  } catch {
    return null;
  }
}
function ghIssueAuthor(repo, number) {
  try {
    const out = _exec(`gh issue view ${number} --repo ${shellQuote(repo)} --json author`).toString();
    return JSON.parse(out)?.author?.login || null;
  } catch {
    return null;
  }
}
function ghIssueComments(repo, number) {
  const out = _exec(`gh issue view ${number} --repo ${shellQuote(repo)} --json comments`).toString();
  const nodes = JSON.parse(out)?.comments ?? [];
  return nodes.map((c) => ({
    id: String(c.id ?? ""),
    body: String(c.body ?? ""),
    viewerDidAuthor: !!c.viewerDidAuthor,
    authorLogin: String(c.author?.login ?? ""),
    authorAssociation: String(c.authorAssociation ?? "")
  }));
}
function ghUpdateIssueComment(commentId, body) {
  const m = "mutation($id:ID!,$b:String!){updateIssueComment(input:{id:$id,body:$b}){issueComment{id}}}";
  _exec(`gh api graphql -f query=${shellQuote(m)} -f id=${shellQuote(commentId)} -f b=${shellQuote(stampProvenance(body))}`, { stdio: "ignore" });
}
function ghCreateReview(repo, number, payload) {
  const [owner, name] = repo.split("/");
  const stamped = {
    ...payload,
    body: stampProvenance(payload.body),
    comments: payload.comments.map((c) => ({ ...c, body: stampProvenance(c.body) }))
  };
  _exec(`gh api repos/${shellQuote(owner)}/${shellQuote(name)}/pulls/${number}/reviews --method POST --input -`, { input: JSON.stringify(stamped), stdio: ["pipe", "ignore", "pipe"] });
}
function ghReviewThreads(repo, number, opts = {}) {
  const q = "query($o:String!,$r:String!,$n:Int!,$c:String){repository(owner:$o,name:$r){pullRequest(number:$n){" + "reviewThreads(first:100,after:$c){pageInfo{hasNextPage endCursor} nodes{id isResolved comments(first:1){nodes{path line author{login} body createdAt}}}}}}}";
  const threads = [];
  const cursors = new Set;
  const ids = new Set;
  let cursor;
  for (;; ) {
    const pr = ghGraphQL(repo, q, number, cursor)?.repository?.pullRequest;
    if (!pr)
      throw new Error(`GraphQL returned no pull request ${repo}#${number} (repository null or unreadable)`);
    const connection = pr.reviewThreads;
    if (!Array.isArray(connection?.nodes) || typeof connection?.pageInfo?.hasNextPage !== "boolean") {
      throw new Error(`GraphQL returned incomplete review threads for ${repo}#${number}`);
    }
    for (const t of connection.nodes) {
      const c = t?.comments?.nodes?.[0];
      if (typeof t?.id !== "string" || !t.id || typeof t.isResolved !== "boolean" || typeof c?.body !== "string" || ids.has(t.id)) {
        throw new Error(`GraphQL returned incomplete or repeated review thread for ${repo}#${number}`);
      }
      ids.add(t.id);
      const submittedAt = typeof c.createdAt === "string" && c.createdAt.trim() !== "" ? c.createdAt : undefined;
      threads.push({
        id: t.id,
        isResolved: t.isResolved,
        path: c.path ?? "",
        line: c.line ?? null,
        author: c.author?.login ?? "",
        body: opts.fullBodies ? c.body : c.body.slice(0, 240),
        bodyTruncated: !opts.fullBodies && c.body.length > 240,
        ...submittedAt ? { submittedAt } : {}
      });
    }
    if (!connection.pageInfo.hasNextPage)
      return threads;
    const next = connection.pageInfo.endCursor;
    if (typeof next !== "string" || !next || cursors.has(next) || connection.nodes.length === 0) {
      throw new Error(`GraphQL review-thread pagination did not advance for ${repo}#${number}`);
    }
    cursors.add(next);
    cursor = next;
  }
}
function reviewThreadCensus(threads, me) {
  const unresolved = threads.filter((t) => !t.isResolved);
  const login = me.trim();
  const external = unresolved.filter((t) => !login || t.author !== login);
  return {
    unresolved,
    unresolvedThreads: unresolved.length,
    externalUnresolved: external.length,
    blocking: external.length > 0
  };
}
function ghResolveReviewThread(threadId) {
  const m = "mutation($t:ID!){resolveReviewThread(input:{threadId:$t}){thread{isResolved}}}";
  try {
    _exec(`gh api graphql -f query=${shellQuote(m)} -f t=${shellQuote(threadId)}`, { stdio: "ignore" });
  } catch {}
}
function ghReplyToReviewThread(threadId, body) {
  const m = "mutation($t:ID!,$b:String!){addPullRequestReviewThreadReply(input:{pullRequestReviewThreadId:$t,body:$b}){comment{id}}}";
  _exec(`gh api graphql -f query=${shellQuote(m)} -f t=${shellQuote(threadId)} -f b=${shellQuote(body)}`, { stdio: ["ignore", "pipe", "pipe"] });
}
var FIELDS = "number,title,body,state,labels,assignees,url,createdAt", ISSUE_READ_ANSWERED_PATTERNS, SHIPFLOW_TRIAGED_MARKER, VIA_SHIPFLOW_LABEL, DETAIL_FIELDS, MATCHABLE_PR_FIELDS = "number,title,body,headRefName,baseRefName,isDraft,url,author,closingIssuesReferences", HeadCommitMismatchError, PR_FIELDS = "number,title,body,headRefName,baseRefName,url,isDraft,reviewDecision,mergeable,labels,reviews,comments,statusCheckRollup,closingIssuesReferences,createdAt,updatedAt,author,isCrossRepository,headRepositoryOwner,headRefOid,mergedAt", GH_GRAPHQL_PAGE_MAX = 100, LIST_BY_LABEL_FIELDS, MONITOR_PR_FIELDS = "state,isDraft,headRefName,baseRefName,headRefOid,mergeable,reviewDecision,statusCheckRollup,reviews,url,title", LABEL_COLORS, LABEL_PREFIX_COLORS, BODY_REVISION_PAGE_CAP = 50;
var init_gh = __esm(() => {
  init_sh();
  init_shipflow_contract_data();
  init_provenance();
  init_pr_state();
  init_config();
  init_sh();
  ISSUE_READ_ANSWERED_PATTERNS = [
    /could not resolve to an issue/i,
    /could not resolve to a pullrequest/i,
    /could not resolve to an issue or pull request/i,
    /\bno issue found\b/i,
    /\b(?:http )?404\b(?=[^\n]*\/issues\/\d+)/i
  ];
  SHIPFLOW_TRIAGED_MARKER = SHIPFLOW_CONTRACT.markers.triaged;
  VIA_SHIPFLOW_LABEL = SHIPFLOW_CONTRACT.labels.names.viaShipflow;
  DETAIL_FIELDS = `${FIELDS},author,milestone,updatedAt,closedAt`;
  HeadCommitMismatchError = class HeadCommitMismatchError extends Error {
    expectedSha;
    code = "head_commit_mismatch";
    constructor(expectedSha, detail) {
      super(detail?.trim() ? `PR head no longer matches ${expectedSha}: ${detail.trim()}` : `PR head no longer matches ${expectedSha}`);
      this.expectedSha = expectedSha;
      this.name = "HeadCommitMismatchError";
    }
  };
  LIST_BY_LABEL_FIELDS = `${FIELDS},comments`;
  LABEL_COLORS = SHIPFLOW_CONTRACT.labels.colors;
  LABEL_PREFIX_COLORS = SHIPFLOW_CONTRACT.labels.prefixColors;
});

// src/commands/helpers.ts
function buildClientAuth(auth, creds) {
  if (auth.kind === "jwt" && creds)
    return { jwt: auth.token, ...refreshOpts(creds) };
  return { apiKey: auth.token };
}
function getClient(cmd) {
  const opts = cmd.optsWithGlobals();
  const auth = resolveAuthToken();
  if (!auth) {
    console.error("Not signed in. Run: renaiss-shipflow login (or set SHIPFLOW_API_KEY).");
    process.exit(1);
  }
  return new ShipFlowClient({ baseUrl: resolveApiUrl(opts.apiUrl), ...buildClientAuth(auth, loadCredentials()) });
}
function loadJwtCtx(program2) {
  const auth = resolveAuthToken();
  const creds = loadCredentials();
  if (!auth || !creds) {
    console.error("Not signed in. Run: renaiss-shipflow login");
    process.exit(1);
  }
  const client = new ShipFlowClient({ baseUrl: resolveApiUrl(program2.optsWithGlobals().apiUrl), jwt: auth.token, ...refreshOpts(creds) });
  return { auth, creds, client };
}
async function loadCtx(program2) {
  const { auth, creds, client } = loadJwtCtx(program2);
  let project = await resolveProject(client, creds);
  let healAttempted = false;
  const unlocked = client;
  const inner = unlocked.request.bind(client);
  unlocked.request = async (method, path, body) => {
    try {
      return await inner(method, path, body);
    } catch (e) {
      const staleId = project.projectId;
      const touchesStale = path.includes(`/projects/${encodeURIComponent(staleId)}`) || path.includes(`/projects/${staleId}`);
      if (healAttempted || !touchesStale || !isProjectNotFoundError(e))
        throw e;
      healAttempted = true;
      project = await refreshStaleProject(client, creds);
      const rewritten = path.split(staleId).join(project.projectId);
      return await inner(method, rewritten, body);
    }
  };
  return {
    auth,
    creds,
    client,
    get project() {
      return project;
    }
  };
}
function repoOverrideBypassesProject(repoOverride, cwdRepo) {
  const target = repoOverride?.trim();
  if (!target)
    return false;
  return target.toLowerCase() !== (cwdRepo ?? "").toLowerCase();
}
function repoOverrideMakesProjectNotApplicable(repoOverride, cwdRepo) {
  return cwdRepo !== null && repoOverrideBypassesProject(repoOverride, cwdRepo);
}
async function loadGhCtx(program2, repoOverride) {
  const { auth, creds, client } = loadJwtCtx(program2);
  const cwdRepo = cwdRepoFullName();
  if (repoOverrideBypassesProject(repoOverride, cwdRepo)) {
    return {
      auth,
      creds,
      client,
      project: { repoFullName: repoOverride.trim(), projectId: null, projectName: null },
      degraded: [],
      projectNotApplicable: repoOverrideMakesProjectNotApplicable(repoOverride, cwdRepo)
    };
  }
  const r = await resolveProjectDegradable(client, creds);
  if (r.warning)
    console.warn(r.warning);
  return {
    auth,
    creds,
    client,
    project: {
      repoFullName: r.repoFullName,
      projectId: r.project?.projectId ?? null,
      projectName: r.project?.projectName ?? null
    },
    degraded: r.degraded,
    projectNotApplicable: false
  };
}
function degradedField(ctx) {
  return ctx.degraded.length ? { degraded: ctx.degraded } : {};
}
async function signalBestEffort(ctx, refKind, n, action, body, label) {
  try {
    await ctx.client.signal(ctx.creds.org, ctx.project.projectId, refKind, n, action, body);
    return true;
  } catch (e) {
    if (label)
      console.warn(`${label}: ${e instanceof Error ? e.message : String(e)}`);
    return false;
  }
}
function getApiCtx(cmd) {
  return { client: getClient(cmd), org: getOrg(cmd), format: getFormat(cmd) };
}
function resolveTarget(ctx, numberStr, opts) {
  return { number: parseInt(numberStr, 10), repo: opts.repo ?? ctx.project.repoFullName };
}
function subcommandFlag(cmd, key) {
  const own = cmd.opts()[key];
  if (typeof own === "string" && own)
    return own;
  if (cmd.getOptionValueSourceWithGlobals(key) !== "cli")
    return;
  const value = cmd.optsWithGlobals()[key];
  return typeof value === "string" && value ? value : undefined;
}
function getOrg(cmd) {
  return cmd.optsWithGlobals().org || "default";
}
function getFormat(cmd) {
  return resolveFormat(cmd.opts());
}
function requireFlagWhenMachine(opts, flag, value) {
  if ((opts.json || opts.yaml) && value === undefined) {
    throw new UsageError(`${flag} is required with --json/--yaml`);
  }
}
function installJsonUsageOverride(program2) {
  const jsonRequested = () => process.argv.includes("--json");
  program2.configureOutput({
    outputError: (str, write) => {
      if (!jsonRequested())
        write(str);
    }
  });
  program2.exitOverride((err) => {
    if (COMMANDER_PASSTHROUGH.has(err.code))
      process.exit(err.exitCode);
    if (jsonRequested()) {
      const message = err.message.replace(/^error:\s*/i, "");
      console.log(JSON.stringify({ error: message }));
      process.exit(1);
    }
    process.exit(err.exitCode);
  });
}
function resolveMeLogin(context) {
  const me = ghCurrentLogin();
  if (!me) {
    throw new UsageError(`${context}: gh login unresolved (\`gh api user\` failed — auth/network?) — refusing an unfiltered, repo-wide fallback; check \`gh auth status\``);
  }
  return me;
}
function runAction(fn) {
  return async (...args) => {
    try {
      await fn(...args);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const cmd = args[args.length - 1];
      const opts = typeof cmd?.optsWithGlobals === "function" ? cmd.optsWithGlobals() : typeof cmd?.opts === "function" ? cmd.opts() : {};
      const code = err instanceof ApiError || err instanceof WorkflowTriggerError ? err.code : undefined;
      if (opts?.json)
        console.log(JSON.stringify({ error: message, ...code ? { code } : {} }));
      else
        console.error(`Error: ${message}`);
      process.exit(err instanceof UsageError ? 1 : UNEXPECTED_EXIT_CODE);
    }
  };
}
async function readStdin() {
  const chunks = [];
  for await (const c of process.stdin)
    chunks.push(c);
  return Buffer.concat(chunks).toString("utf8");
}
var UNEXPECTED_EXIT_CODE = 10, UsageError, COMMANDER_PASSTHROUGH;
var init_helpers = __esm(() => {
  init_client();
  init_config();
  init_project();
  init_output();
  init_gh();
  init_output();
  UsageError = class UsageError extends Error {
  };
  COMMANDER_PASSTHROUGH = new Set([
    "commander.help",
    "commander.helpDisplayed",
    "commander.version"
  ]);
});

// src/index.ts
import { createRequire as createRequire3 } from "node:module";

// ../../node_modules/commander/esm.mjs
var import__ = __toESM(require_commander(), 1);
var {
  program,
  createCommand,
  createArgument,
  createOption,
  CommanderError,
  InvalidArgumentError,
  InvalidOptionArgumentError,
  Command,
  Argument,
  Option,
  Help
} = import__.default;

// src/index.ts
init_helpers();

// src/commands/auth.ts
init_config();
init_helpers();
function registerAuthCommands(program2) {
  const auth = program2.command("auth").description("Manage authentication");
  auth.command("login").description("[deprecated] Authenticate with an API key — prefer `renaiss-shipflow login`").argument("[api-key]", "API key (sfk_...)").action(runAction(async (apiKey) => {
    if (!apiKey) {
      const { promptText: promptText2 } = await Promise.resolve().then(() => (init_prompts(), exports_prompts));
      apiKey = await promptText2("Enter your RenaissShipFlow API key (sfk_...): ");
    }
    if (!apiKey) {
      console.error("Error: API key is required.");
      process.exit(1);
    }
    const config = loadConfig();
    config.apiKey = apiKey;
    saveConfig(config);
    console.log("API key saved. You can now use renaiss-shipflow commands.");
    console.log("Note: `auth login` is deprecated — prefer `renaiss-shipflow login` (GitHub sign-in, works for every command).");
  }));
  auth.command("logout").description("Clear stored credentials").action(runAction(() => {
    clearConfig();
    clearCredentials();
    console.log("Logged out. Stored credentials cleared.");
  }));
  auth.command("status").description("Show current authentication status").action(runAction(() => {
    const key = resolveApiKey();
    if (key) {
      const masked = key.substring(0, 8) + "..." + key.substring(key.length - 4);
      console.log(`Authenticated with key: ${masked}`);
      if (process.env.SHIPFLOW_API_KEY) {
        console.log("  (from SHIPFLOW_API_KEY env var)");
      } else {
        console.log("  (from ~/.config/renaissshipflow/config.json)");
      }
    } else {
      console.log("Not authenticated. Run: renaiss-shipflow login");
    }
  }));
}

// src/commands/repos.ts
init_helpers();
init_output();

// src/term-render.ts
function meter(n, total) {
  if (total <= 0)
    return String(n);
  const clamped = Math.min(Math.max(n, 0), total);
  const segments = 5;
  let filled = Math.floor(clamped * segments / total);
  if (clamped > 0 && filled === 0)
    filled = 1;
  return "▰".repeat(filled) + "▱".repeat(segments - filled) + ` ${clamped}/${total}`;
}
function isWide(cp) {
  return cp >= 4352 && cp <= 4447 || cp >= 11904 && cp <= 42191 || cp >= 44032 && cp <= 55203 || cp >= 63744 && cp <= 64255 || cp >= 65280 && cp <= 65376 || cp >= 9728 && cp <= 10175 || cp >= 8960 && cp <= 9215 || cp >= 126976 && cp <= 129791;
}
function displayWidth(s) {
  let w = 0;
  for (const ch of s) {
    const cp = ch.codePointAt(0);
    if (cp === 8205 || cp === 65039 || cp >= 768 && cp <= 879)
      continue;
    w += isWide(cp) ? 2 : 1;
  }
  return w;
}
function padDisplay(s, width) {
  return s + " ".repeat(Math.max(0, width - displayWidth(s)));
}
function renderTable(headers, rows) {
  const all = [headers, ...rows];
  const widths = headers.map((_, c) => Math.max(...all.map((r) => displayWidth(r[c] ?? ""))));
  const line = (r) => headers.map((_, c) => padDisplay(r[c] ?? "", widths[c])).join("  ").trimEnd();
  return [line(headers), widths.map((w) => "─".repeat(w)).join("  "), ...rows.map(line)];
}

// src/commands/repos.ts
function protectionGlyph(state) {
  switch (state) {
    case "applied":
      return "✅ applied";
    case "in_sync":
      return "✅ in sync";
    case "drift":
      return "\uD83D\uDFE0 drift";
    case "unsupported":
      return "⛔ unsupported";
    case "unreadable":
      return "\uD83D\uDD12 unreadable";
    default:
      return "\uD83D\uDD34 error";
  }
}
function protectionRows(report) {
  return report.repos.map((r) => [r.fullName, r.status.branch || "?", protectionGlyph(r.status.state), r.status.reason ?? ""]);
}
function protectionVerdict(report, applied) {
  const count = (s) => report.repos.filter((r) => r.status.state === s).length;
  const parts = [`${report.repos.length} repo(s)`];
  if (count("applied"))
    parts.push(`${count("applied")} applied`);
  if (count("in_sync"))
    parts.push(`${count("in_sync")} in sync`);
  if (count("drift"))
    parts.push(`${count("drift")} drifted${applied ? "" : " (run with --apply to fix)"}`);
  if (count("unsupported"))
    parts.push(`${count("unsupported")} unsupported (GitHub refuses: plan or App permission)`);
  if (count("unreadable"))
    parts.push(`${count("unreadable")} unreadable (no admin)`);
  if (count("error"))
    parts.push(`${count("error")} error`);
  return `Branch protection — ${parts.join(" · ")} · enforcement ${report.enforced ? "on (hourly sweep)" : "off"}`;
}
function transferTarget(currentFullName, newOwner) {
  if (newOwner.includes("/"))
    return newOwner;
  return `${newOwner}/${currentFullName.split("/")[1]}`;
}
function parseRepoFullName(repo) {
  const [owner, name, extra] = repo.split("/");
  if (!owner || !name || extra !== undefined) {
    throw new Error(`repo must be the current "owner/name", got "${repo}".`);
  }
  return { owner, name };
}
function registerRepoCommands(program2) {
  const repos = program2.command("repos").description("Manage tracked repositories");
  repos.command("list").description("List tracked repositories").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (_opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const data = await client.listRepos(org);
    formatOutput(format, data, () => {
      if (data.length === 0) {
        console.log("No repositories tracked. Use: renaiss-shipflow repos add <owner/repo>");
        return;
      }
      printTable(["Name", "Full Name", "Active", "Workflows", "Last Activity"], data.map((r) => [
        r.name,
        r.fullName,
        r.isActive ? "yes" : "no",
        `${r.enabledWorkflowCount}/${r.workflowCount}`,
        r.lastActivityAt ?? "never"
      ]));
    });
  }));
  repos.command("protection").description("Branch protection of every tracked repo against the ShipFlow profile (issue #1196); --apply writes it where it drifts (owner only)").option("--apply", "Write the profile to every repo that drifts or is unprotected (owners only; each write is audited)").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const report = opts.apply ? await client.applyProtection(org) : await client.getProtection(org);
    formatOutput(format, report, () => {
      console.log(protectionVerdict(report, Boolean(opts.apply)));
      if (report.repos.length === 0) {
        console.log("No repositories tracked. Use: renaiss-shipflow repos add <owner/repo>");
        return;
      }
      printTable(["Repo", "Branch", "State", "Detail"], protectionRows(report));
      if (!report.enforced) {
        console.log('Turn on "Enforce branch protection" in the dashboard (Settings → Repo Ops) so the server re-applies the profile hourly and on every new repo.');
      }
    });
  }));
  repos.command("add").description("Start tracking a new repository").argument("<repo>", "Full repository name (owner/repo)").action(runAction(async (repo, _opts, cmd) => {
    const { client, org } = getApiCtx(cmd);
    await client.updateWorkflow(org, repo, "issue_triage", { enabled: false });
    console.log(`Repository "${repo}" is now tracked by RenaissShipFlow.`);
  }));
  repos.command("transfer").description("Point ShipFlow at a repo's new GitHub owner after a transfer/rename (htmlUrl is derived, so it updates too)").argument("<new-owner>", "New GitHub owner; may be a full owner/name with --repo to rename at the same time").option("--repo <owner/name>", "Transfer one tracked repo (its CURRENT full name)").option("--project <name>", "Transfer every tracked repo in this ShipFlow project").option("--json", "Output as JSON").action(runAction(async (newOwner, opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    if (!opts.repo === !opts.project) {
      throw new Error("Pass exactly one of --repo <owner/name> or --project <name>.");
    }
    let targets;
    if (opts.repo) {
      const [owner, name, extra] = opts.repo.split("/");
      if (!owner || !name || extra !== undefined) {
        throw new Error(`--repo must be the current "owner/name", got "${opts.repo}".`);
      }
      targets = [{ owner, name }];
    } else {
      if (newOwner.includes("/")) {
        throw new Error("With --project, <new-owner> must be a bare owner (repos keep their names).");
      }
      const all = await client.listRepos(org);
      targets = all.filter((r) => r.projectName === opts.project).map((r) => {
        const [owner, name] = r.fullName.split("/");
        return { owner, name };
      });
      if (targets.length === 0) {
        const known = [...new Set(all.map((r) => r.projectName).filter(Boolean))];
        throw new Error(`No tracked repos in project "${opts.project}". Projects with repos: ${known.join(", ") || "(none)"}.`);
      }
    }
    const results = [];
    for (const t of targets) {
      results.push(await client.transferRepo(org, t.owner, t.name, transferTarget(`${t.owner}/${t.name}`, newOwner)));
    }
    formatOutput(format, results, () => {
      for (const r of results)
        console.log(`${r.previousFullName} → ${r.fullName}`);
      console.log(`${results.length} repo${results.length === 1 ? "" : "s"} transferred.`);
      console.log("");
      console.log("Next steps (ShipFlow cannot do these for you):");
      console.log(`  - Install the ShipFlow GitHub App on ${newOwner.split("/")[0]} so webhooks and reviews reconnect`);
      console.log("  - Update any external bindings (npm trusted publishing, deploys) that name the old owner");
    });
  }));
  repos.command("deactivate").description("Park a tracked repo binding (isActive=false; does not delete)").argument("<repo>", "Full repository name (owner/repo)").option("--json", "Output as JSON").action(runAction(async (repo, _opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const { owner, name } = parseRepoFullName(repo);
    const data = await client.deactivateRepo(org, owner, name);
    formatOutput(format, data, () => {
      console.log(`${data.fullName} deactivated (isActive=${data.isActive}).`);
      console.log("GitHub writes for this binding stay parked until: renaiss-shipflow repos reconnect <owner/name>");
    });
  }));
  repos.command("reconnect").description("Unpark a tracked repo binding if GitHub still lists it on this tenant install").argument("<repo>", "Full repository name (owner/repo)").option("--json", "Output as JSON").action(runAction(async (repo, _opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const { owner, name } = parseRepoFullName(repo);
    const data = await client.reconnectRepo(org, owner, name);
    formatOutput(format, data, () => {
      console.log(`${data.fullName} reconnected (isActive=${data.isActive}).`);
    });
  }));
  repos.command("show").description("Show details for a specific repository").argument("<repo>", "Repository name").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (repo, _opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const data = await client.getRepo(org, repo);
    formatOutput(format, data, () => {
      console.log(`Repository: ${data.fullName}`);
      console.log(`  Active: ${data.isActive ? "yes" : "no"}`);
      console.log(`  URL: ${data.htmlUrl}`);
      console.log(`  Workflows:`);
      if (data.workflowConfigs.length === 0) {
        console.log("    (none configured)");
      } else {
        const rows = data.workflowConfigs.map((wf) => [
          wf.workflowType,
          wf.enabled ? "enabled" : "disabled",
          wf.lastRunAt ?? "never"
        ]);
        for (const l of renderTable(["Workflow", "Status", "Last run"], rows))
          console.log(`    ${l}`);
      }
    });
  }));
}

// src/commands/workflows.ts
init_client();
init_helpers();
init_output();
function registerWorkflowCommands(program2) {
  const workflows = program2.command("workflows").description("Manage repository workflows");
  workflows.command("list").description("List workflows for a repository").requiredOption("--repo <repo>", "Repository name or owner/repo").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const target = resolveWorkflowRepo(await client.listRepos(org), opts.repo);
    const repo = await client.getRepo(org, target.fullName);
    formatOutput(format, repo.workflowConfigs, () => {
      if (repo.workflowConfigs.length === 0) {
        console.log("No workflows configured for this repository.");
        return;
      }
      printTable(["Type", "Enabled", "Last Run", "Status"], repo.workflowConfigs.map((wf) => [
        wf.workflowType,
        wf.enabled ? "yes" : "no",
        wf.lastRunAt ?? "never",
        wf.lastRunStatus ?? "-"
      ]));
    });
  }));
  workflows.command("enable").description("Enable a workflow for a repository").argument("<type>", "Workflow type (e.g. issue_triage, patch_notes)").requiredOption("--repo <repo>", "Repository name or owner/repo").action(runAction(async (type, opts, cmd) => {
    const { client, org } = getApiCtx(cmd);
    const repo = resolveWorkflowRepo(await client.listRepos(org), opts.repo);
    await client.updateWorkflow(org, repo.fullName, type, { enabled: true });
    console.log(`Workflow "${type}" enabled on ${opts.repo}.`);
  }));
  workflows.command("disable").description("Disable a workflow for a repository").argument("<type>", "Workflow type (e.g. issue_triage, patch_notes)").requiredOption("--repo <repo>", "Repository name or owner/repo").action(runAction(async (type, opts, cmd) => {
    const { client, org } = getApiCtx(cmd);
    const repo = resolveWorkflowRepo(await client.listRepos(org), opts.repo);
    await client.updateWorkflow(org, repo.fullName, type, { enabled: false });
    console.log(`Workflow "${type}" disabled on ${opts.repo}.`);
  }));
  workflows.command("configure").description("Configure workflow settings").argument("<type>", "Workflow type").requiredOption("--repo <repo>", "Repository name or owner/repo").option("--set <key=value...>", "Set configuration values", collectKeyValue, {}).action(runAction(async (type, opts, cmd) => {
    const { client, org } = getApiCtx(cmd);
    const settings = opts.set;
    if (Object.keys(settings).length === 0) {
      console.error("Error: At least one --set key=value is required.");
      process.exit(1);
    }
    const repo = resolveWorkflowRepo(await client.listRepos(org), opts.repo);
    await client.updateWorkflow(org, repo.fullName, type, { settings });
    console.log(`Workflow "${type}" configured on ${opts.repo}.`);
    for (const [k, v] of Object.entries(settings)) {
      console.log(`  ${k} = ${v}`);
    }
  }));
}
function collectKeyValue(value, prev) {
  const idx = value.indexOf("=");
  if (idx === -1) {
    console.error(`Error: Invalid --set format "${value}". Expected key=value.`);
    process.exit(1);
  }
  prev[value.substring(0, idx)] = value.substring(idx + 1);
  return prev;
}

// src/commands/dead-letters.ts
init_helpers();
init_output();
function deadLetterID(raw) {
  if (!/^[0-9]{1,20}-[0-9]{1,20}$/.test(raw)) {
    throw new UsageError("Use a dead-letter id from dead-letters list.");
  }
  return raw;
}
function deadLetterLimit(raw) {
  if (!/^\d+$/.test(raw) || Number(raw) < 1 || Number(raw) > 100) {
    throw new UsageError("--limit must be an integer from 1 to 100.");
  }
  return Number(raw);
}
function registerDeadLettersCommand(program2) {
  const dead = program2.command("dead-letters").description("Inspect or resolve your tenant's dead letters (owner only; metadata only)");
  dead.command("list").option("--cursor <id>", "Continue from the previous nextCursor").option("--limit <n>", "Page size, 1–100", "20").option("--json").option("--yaml").action(runAction(async (opts, cmd) => {
    const limit = deadLetterLimit(opts.limit);
    const cursor = opts.cursor ? deadLetterID(opts.cursor) : "";
    const { client, org, format } = getApiCtx(cmd);
    const page = await client.listDeadLetters(org, cursor, limit);
    formatOutput(format, page, () => {
      if (page.items.length) {
        printTable(["ID", "Workflow", "Reason", "Parked at"], page.items.map((e) => [e.id, e.workflow, e.reason, e.deadAt]));
      } else {
        console.log(page.nextCursor ? "No entries for this tenant in this page." : "No dead letters.");
      }
      if (page.nextCursor)
        console.log(`Continue: dead-letters list --cursor ${page.nextCursor}`);
    });
  }));
  for (const action of ["remove", "replay"]) {
    dead.command(`${action} <id>`).description(action === "remove" ? "Remove one dead letter, audited" : "Replay once with current settings, audited").option("--json").option("--yaml").action(runAction(async (id, _opts, cmd) => {
      deadLetterID(id);
      const { client, org, format } = getApiCtx(cmd);
      const result = action === "remove" ? await client.removeDeadLetter(org, id) : await client.replayDeadLetter(org, id);
      formatOutput(format, result, () => console.log(action === "remove" ? `Removed dead letter ${id}.` : `Replayed dead letter ${id} with current settings.`));
    }));
  }
}

// src/commands/activity.ts
init_config();
init_helpers();
init_output();
function parseLast(raw) {
  try {
    return parseIntStrict("--last", raw);
  } catch (e) {
    throw new UsageError(e instanceof Error ? e.message : String(e));
  }
}
function registerActivityCommand(program2) {
  program2.command("activity").description("View recent workflow activity").option("--last <n>", "Number of recent events to show", "10").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (opts, cmd) => {
    const last = parseLast(opts.last);
    const { client, org, format } = getApiCtx(cmd);
    const events = last === 0 ? [] : (await client.listActivity(org, { limit: last })).data;
    formatOutput(format, events, () => {
      if (events.length === 0) {
        console.log("No recent activity.");
        return;
      }
      printTable(["Time", "Repo", "Workflow", "Status", "Trigger"], events.map((e) => [
        e.startedAt,
        e.repoName || e.repositoryId || "-",
        e.workflowType,
        e.status,
        e.triggerEvent || "-"
      ]));
    });
  }));
}

// src/commands/channels.ts
init_helpers();
init_output();
init_shipflow_contract_data();
function registerChannelCommands(program2) {
  const channels = program2.command("channels").description("Manage notification channels");
  channels.command("list").description("List notification channels").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (_opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    const data = await client.listChannels(org);
    formatOutput(format, data, () => {
      if (data.length === 0) {
        console.log("No notification channels configured.");
        return;
      }
      printTable(["ID", "Type", "Label", "Identifier", "Created"], data.map((c) => [
        c.id,
        c.channelType,
        c.label,
        c.channelIdentifier,
        c.createdAt
      ]));
    });
  }));
  channels.command("add").description("Add a notification channel").requiredOption("--type <type>", `Channel type (${SHIPFLOW_CONTRACT.channelTypes.values.join(", ")})`).requiredOption("--identifier <id>", "Channel identifier (e.g. channel ID, URL)").requiredOption("--label <name>", "Display label").action(runAction(async (opts, cmd) => {
    const { client, org } = getApiCtx(cmd);
    const channel = await client.addChannel(org, {
      channelType: opts.type,
      channelIdentifier: opts.identifier,
      label: opts.label
    });
    console.log(`Channel "${channel.label}" (${channel.channelType}) added.`);
    console.log(`  ID: ${channel.id}`);
  }));
}

// src/commands/stats.ts
init_helpers();
init_output();
var USAGE_COLUMNS = ["Requests", "Tokens In", "Tokens Out", "Cache Hits", "Cost (USD)"];
var STAGE_TABLE_HEADERS = ["Stage", ...USAGE_COLUMNS];
var MODEL_TABLE_HEADERS = ["Model", ...USAGE_COLUMNS];
function num(n) {
  return (n ?? 0).toLocaleString("en-US");
}
function cost(n) {
  return `$${(n ?? 0).toFixed(4)}`;
}
function cacheHits(cacheReadTokens, tokensIn) {
  const read = cacheReadTokens ?? 0;
  if (read <= 0)
    return "0";
  if (!tokensIn || tokensIn <= 0)
    return num(read);
  const pct = Math.round(read / (read + tokensIn) * 100);
  return `${num(read)} (${pct}%)`;
}
function buildUsageRows(byKey) {
  const tokens = (s) => (s.tokensIn ?? 0) + (s.tokensOut ?? 0);
  return Object.entries(byKey ?? {}).sort((a, b) => (b[1].costUsd ?? 0) - (a[1].costUsd ?? 0) || tokens(b[1]) - tokens(a[1]) || a[0].localeCompare(b[0])).map(([name, s]) => [
    name,
    num(s.requests),
    num(s.tokensIn),
    num(s.tokensOut),
    cacheHits(s.cacheReadTokens ?? 0, s.tokensIn),
    cost(s.costUsd)
  ]);
}
function buildStageRows(stats) {
  return buildUsageRows(stats.byStage);
}
function buildModelRows(stats) {
  return buildUsageRows(stats.byModel);
}
function registerStatsCommand(program2) {
  program2.command("stats").description("Show usage statistics for the current billing period").option("--tokens", "Show per-stage AI token usage (from ai_logs) instead of execution counts").option("--days <n>", "Lookback window in days for --tokens", "30").option("--json", "Output as JSON").option("--yaml", "Output as YAML").action(runAction(async (opts, cmd) => {
    const { client, org, format } = getApiCtx(cmd);
    if (opts.tokens) {
      const days = Number.parseInt(String(opts.days), 10);
      const windowDays = Number.isFinite(days) && days > 0 ? days : 30;
      const stats2 = await client.getTokenStats(org, windowDays);
      formatOutput(format, stats2, () => {
        console.log(`AI Token Usage (last ${windowDays} days)`);
        console.log(`  Total Requests: ${num(stats2.totalRequests)}`);
        console.log(`  Tokens In:      ${num(stats2.totalTokensIn)}`);
        console.log(`  Tokens Out:     ${num(stats2.totalTokensOut)}`);
        console.log(`  Cache Hits:     ${cacheHits(stats2.totalCacheReadTokens ?? 0, stats2.totalTokensIn)}`);
        console.log(`  Total Cost:     ${cost(stats2.totalCostUsd)}`);
        const rows = buildStageRows(stats2);
        if (rows.length === 0) {
          console.log(`
No AI usage recorded for this period.`);
          return;
        }
        console.log(`
By Stage:`);
        printTable(STAGE_TABLE_HEADERS, rows);
        const modelRows = buildModelRows(stats2);
        if (modelRows.length > 0) {
          console.log(`
By Model:`);
          printTable(MODEL_TABLE_HEADERS, modelRows);
        }
      });
      return;
    }
    const stats = await client.getStats(org);
    formatOutput(format, stats, () => {
      console.log(`Usage Statistics`);
      console.log(`  ${meter(stats.successCount, stats.totalExecutions)} succeeded`);
      console.log(`  Total Executions: ${stats.totalExecutions}`);
      console.log(`  Succeeded:        ${stats.successCount}`);
      console.log(`  Failed:           ${stats.failureCount}`);
      console.log(`  Active Repos:     ${stats.activeRepos}`);
      if (stats.workflowBreakdown && Object.keys(stats.workflowBreakdown).length > 0) {
        console.log(`  By Workflow:`);
        const rows = Object.entries(stats.workflowBreakdown).map(([type, count]) => [type, String(count)]);
        for (const l of renderTable(["Workflow", "Runs"], rows))
          console.log(`    ${l}`);
      }
    });
  }));
}

// src/commands/trigger.ts
init_client();
init_helpers();
function registerTriggerCommand(program2) {
  program2.command("trigger").description("Manually trigger a workflow").argument("<workflow-type>", "Workflow type to trigger (e.g. regression_tests)").requiredOption("--repo <repo>", "Repository name or owner/repo").option("--issue-number <number>", "Issue number for issue_triage").option("--commit-sha <sha>", "Commit SHA for commit_impact").option("--base-sha <sha>", "Base SHA for commit_impact").option("--tag <tag>", "Release tag for patch_notes, regression_tests, or uat").option("--after-tag <tag>", "Previous release tag for patch_notes").option("--ref <ref>", "Git ref to test").option("--preview-url <url>", "Preview URL to test").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (workflowType, opts, cmd) => {
    const issueNumber = opts.issueNumber === undefined ? undefined : Number(opts.issueNumber);
    if (issueNumber !== undefined && (!Number.isSafeInteger(issueNumber) || issueNumber <= 0)) {
      throw new UsageError("--issue-number must be a positive integer");
    }
    const { client, org } = getApiCtx(cmd);
    const repo = resolveTriggerRepo(await client.listRepos(org), opts.repo);
    const result = await client.triggerWorkflow(org, repo.projectId, workflowType, {
      repo: repo.fullName,
      issue_number: issueNumber,
      commit_sha: opts.commitSha,
      base_sha: opts.baseSha,
      tag: opts.tag,
      after_tag: opts.afterTag,
      ref: opts.ref,
      preview_url: opts.previewUrl
    });
    if (!result?.executionId || result.status !== "queued") {
      throw new WorkflowTriggerError("TRIGGER_NOT_ACCEPTED", "Server did not confirm a queued workflow execution.");
    }
    emit(opts, { workflowType, repo: opts.repo, triggered: true, executionId: result.executionId, status: result.status }, () => console.log(`Workflow "${workflowType}" triggered on ${opts.repo}.`));
  }));
}

// src/commands/login.ts
init_gh();
init_client();
init_config();

// src/profile-select.ts
init_config();
init_project();
import { execSync as execSync3 } from "node:child_process";
function listStores() {
  return ["", ...listProfiles()].map((name) => {
    const creds = credentialsForProfile(name);
    return { name, org: creds?.org ?? "", signedIn: !!creds?.jwt };
  });
}
function selectStoreForOwner(stores, owner) {
  const want = owner.trim().toLowerCase();
  if (!want)
    return null;
  const hits = stores.filter((s) => s.org.trim().toLowerCase() === want);
  return hits.find((s) => s.signedIn) ?? hits[0] ?? null;
}
function profileNameForOrg(org) {
  const slug = org.trim().toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return slug || "org";
}
function storeForLogin(stores, org) {
  const hit = selectStoreForOwner(stores, org);
  if (hit)
    return hit.name;
  const dflt = stores.find((s) => s.name === "");
  const defaultEmpty = !dflt || !dflt.org && !dflt.signedIn;
  return defaultEmpty ? "" : profileNameForOrg(org);
}
function autoProfileDisabled() {
  const v = (process.env.SHIPFLOW_PROFILE_AUTO ?? "").trim().toLowerCase();
  return ["off", "0", "false", "no"].includes(v);
}
function cwdOriginOwner() {
  try {
    const url = execSync3("git remote get-url origin", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return parseGitRemote(url)?.owner ?? null;
  } catch {
    return null;
  }
}
function autoSelectProfile(opts = {}) {
  if (autoProfileDisabled())
    return null;
  const stores = opts.stores ?? listStores();
  if (!stores.some((s) => s.name !== ""))
    return null;
  const owner = opts.owner === undefined ? cwdOriginOwner() : opts.owner;
  if (!owner)
    return null;
  const hit = selectStoreForOwner(stores, owner);
  return hit ? { profile: hit.name, owner } : null;
}
var source = "none";
var selection = null;
function applyProfileSelection(flag) {
  const explicit = (flag ?? "").trim();
  if (explicit) {
    process.env.SHIPFLOW_PROFILE = explicit;
    source = "flag";
    return;
  }
  if (activeProfile()) {
    source = "env";
    return;
  }
  const auto = autoSelectProfile();
  if (auto) {
    process.env.SHIPFLOW_PROFILE = auto.profile;
    source = "auto";
    selection = auto;
  }
}
function profileSource() {
  return source;
}
function autoSelection() {
  return selection;
}

// src/commands/login.ts
init_prompts();
init_helpers();

// src/github-credential.ts
function credentialMode(github) {
  if (!github)
    return "none";
  if (github.mode)
    return github.mode;
  return github.connected ? "app" : "none";
}
function day(iso) {
  return iso ? iso.slice(0, 10) : "";
}
function formatGitHubCredentialLine(github) {
  const mode = credentialMode(github);
  if (mode === "app") {
    const parts = ["GitHub App"];
    if (github?.installationId)
      parts.push(`installation ${github.installationId}`);
    parts.push("events delivered");
    if (github?.tokenIdle && github.account)
      parts.push(`idle token from @${github.account}`);
    return parts.join(" · ");
  }
  if (mode === "token") {
    const parts = ["personal token"];
    if (github?.account)
      parts.push(`@${github.account}`);
    if (github?.tokenType)
      parts.push(github.tokenType);
    parts.push(github?.tokenExpiresAt ? `expires ${day(github.tokenExpiresAt)}` : "no expiry");
    const status = github?.tokenStatus ?? "active";
    const icon = { active: "✅", expiring: "⚠️", revoked: "⛔", insufficient: "⚠️" };
    parts.push(`${icon[status] ?? "❔"} ${status}`);
    if (status !== "active" && github?.tokenDetail)
      parts.push(github.tokenDetail);
    parts.push("events: not delivered");
    return parts.join(" · ");
  }
  return "not connected";
}
function formatTokenConnectSummary(org, github) {
  const who = github?.account ? `@${github.account}` : "your GitHub account";
  const kind = github?.tokenType ? ` (${github.tokenType}${github.tokenExpiresAt ? `, expires ${day(github.tokenExpiresAt)}` : ", no expiry"})` : "";
  return [
    `Connected ${org} with a personal token: ShipFlow acts as ${who}${kind}.`,
    "GitHub events are not delivered in token mode — workflows run when triggered from the CLI, the dashboard, or a schedule.",
    "Install the GitHub App when an org admin approves it; ShipFlow switches over automatically and keeps the token idle."
  ].join(`
`);
}

// src/commands/login.ts
function parseNoTenantPayload(body) {
  let payload;
  try {
    payload = JSON.parse(body);
  } catch {
    return null;
  }
  if (payload?.error?.code !== "NO_TENANT")
    return null;
  return payload;
}
function formatNoTenantHelp(body) {
  const payload = parseNoTenantPayload(body);
  if (!payload)
    return null;
  const appSlug = payload.appSlug || "renaissshipflow";
  const installUrl = `https://github.com/apps/${appSlug}/installations/new`;
  const orgs = Array.isArray(payload.orgs) ? payload.orgs : [];
  const lines = [
    "No ShipFlow organization is set up for your GitHub account yet.",
    "",
    "ShipFlow runs on a GitHub App you install on an org you belong to. Install it here:",
    `  ${installUrl}`
  ];
  if (orgs.length > 0) {
    lines.push("", "Your GitHub orgs:");
    for (const o of orgs) {
      lines.push(o.installed ? `  ✓ ${o.login} — app installed (retry \`renaiss-shipflow login\` in a moment)` : `  ✗ ${o.login} — app not installed`);
    }
  } else {
    lines.push("", "No organizations were found on your GitHub account — install the app on one to get started.");
  }
  lines.push("", "Waiting on an org admin to approve the App? Bridge the gap with your gh token instead (#980):", "  renaiss-shipflow login --with-gh-token --org <org>", "ShipFlow then acts as your GitHub account; GitHub events are not delivered until the App is installed.", "", "Once the app is installed, run `renaiss-shipflow login` again.");
  return lines.join(`
`);
}
function pickTokenConnectOrg(orgs, explicit) {
  if (explicit?.trim())
    return explicit.trim();
  const candidates = (orgs ?? []).filter((o) => !o.installed && !o.connected);
  return candidates.length === 1 ? candidates[0].login : null;
}
function tokenConnectCandidates(orgs) {
  return (orgs ?? []).filter((o) => !o.installed && !o.connected).map((o) => o.login);
}
function tokenConnectTargetAfterExchange(tenants, org) {
  const o = org?.trim();
  if (!o) {
    const have = tenants.map((t) => t.tenant.githubOrg).join(", ");
    return {
      kind: "note",
      message: `You already belong to ${tenants.length} ShipFlow tenant${tenants.length === 1 ? "" : "s"} (${have}); ` + "pass --org <login> to connect another org with your gh token."
    };
  }
  const hit = tenants.find((t) => t.tenant.githubOrg.toLowerCase() === o.toLowerCase());
  return hit ? { kind: "already", org: hit.tenant.githubOrg } : { kind: "connect", org: o };
}
function formatTokenConnectError(status, body) {
  let parsed;
  try {
    parsed = JSON.parse(body);
  } catch {
    parsed = undefined;
  }
  const code = parsed?.error?.code;
  if (status === 422 || code === "GITHUB_TOKEN_INSUFFICIENT") {
    const problems = parsed?.report?.problems ?? [];
    const lines = ["Your gh token does not cover what ShipFlow needs for this org:"];
    for (const p of problems)
      lines.push(`  • ${p}`);
    if (problems.length === 0 && parsed?.error?.message)
      lines.push(`  • ${parsed.error.message}`);
    lines.push("", "Fix: `gh auth refresh -s repo,read:org` (classic scopes), or make sure your account can reach the org's repositories, then retry.");
    return lines.join(`
`);
  }
  if (status === 409 || code === "TENANT_EXISTS") {
    return parsed?.error?.message || "This organization is already connected to ShipFlow. Run `renaiss-shipflow login` without --with-gh-token.";
  }
  if (status === 503 || code === "TOKEN_STORAGE_UNAVAILABLE") {
    return "This ShipFlow server cannot store tokens: SECRET_ENCRYPTION_KEY is not configured. Ask whoever runs it to set one.";
  }
  return null;
}
function loginOrgFlag(opts, cmd) {
  return opts.org || subcommandFlag(cmd, "org");
}
function registerLoginCommand(program2) {
  program2.command("login").description("Sign in to ShipFlow (uses gh auth)").option("--no-gh-bootstrap", "Don't auto-run `gh auth login` if gh isn't logged in").option("--with-gh-token", "If no ShipFlow org exists for your account yet, connect one with your gh token — a bridge while the GitHub App install awaits an org admin's approval (#980)").option("--org <login>", "Org to sign in to (skips the tenant prompt); with --with-gh-token, the org to connect (defaults to your only org without the App)").option("--all", "Sign in to every tenant you belong to, each in its own store (issue #1146) — no prompt").action(runAction(async (opts, cmd) => {
    const org = loginOrgFlag(opts, cmd);
    if (opts.all && org) {
      console.error("--all signs in to every tenant; drop --org (or drop --all to pick one).");
      process.exit(1);
    }
    const explicitStore = profileSource() === "flag" || profileSource() === "env";
    if (opts.all && explicitStore) {
      console.error("--all writes each org to its own store; drop --profile / SHIPFLOW_PROFILE.");
      process.exit(1);
    }
    if (!ghInstalled()) {
      console.error("gh (GitHub CLI) is not installed. See https://cli.github.com/");
      process.exit(1);
    }
    if (ghAuthStatus() === "logged-out") {
      if (!opts.ghBootstrap) {
        console.error("gh is not logged in. Run `gh auth login` first or omit --no-gh-bootstrap.");
        process.exit(1);
      }
      if (!ghAuthLogin()) {
        console.error("gh auth login was cancelled or failed.");
        process.exit(1);
      }
    }
    const ghToken = ghAuthToken();
    if (!ghToken) {
      console.error("Could not read gh auth token.");
      process.exit(1);
    }
    const apiUrl = resolveApiUrl(program2.opts().apiUrl);
    const client = new ShipFlowClient({ baseUrl: apiUrl });
    let result;
    let connectedLine = "";
    try {
      result = await client.exchangeGhToken(ghToken);
      if (opts.withGhToken) {
        const target = tokenConnectTargetAfterExchange(result.tenants, org);
        if (target.kind === "connect") {
          const connected = await connectOrgWithGhToken(client, ghToken, target.org);
          result = connected.result;
          connectedLine = connected.line;
        } else if (target.kind === "note") {
          console.error(target.message);
        }
      }
    } catch (err) {
      const payload = err instanceof ApiError && err.status === 403 ? parseNoTenantPayload(err.body) : null;
      if (!payload)
        throw err;
      if (!opts.withGhToken) {
        console.error(formatNoTenantHelp(err instanceof ApiError ? err.body : "") ?? String(err));
        process.exit(1);
      }
      const connectOrg = await pickOrgForTokenConnect(payload, org);
      const connected = await connectOrgWithGhToken(client, ghToken, connectOrg);
      result = connected.result;
      connectedLine = connected.line;
    }
    const identity = captureGitIdentity();
    if (opts.all) {
      if (connectedLine)
        console.log(connectedLine);
      for (const t of result.tenants) {
        process.env.SHIPFLOW_PROFILE = storeForLogin(listStores(), t.tenant.githubOrg);
        persistSession(t, apiUrl, identity);
        const where2 = activeProfile() ? ` [profile: ${activeProfile()}]` : " [default store]";
        console.log(`Signed in for ${t.tenant.displayName} (${t.tenant.githubOrg})${where2}.`);
      }
      console.log(`${result.tenants.length} tenant${result.tenants.length === 1 ? "" : "s"} signed in (${apiUrl}). ` + "Commands pick the store from each repo's origin owner; `renaiss-shipflow profiles` lists them." + identity.line);
      return;
    }
    const wanted = org?.trim().toLowerCase();
    let chosen = result.tenants.find((t) => wanted && t.tenant.githubOrg.toLowerCase() === wanted) ?? result.tenants[0];
    if (result.tenants.length > 1 && !(wanted && chosen.tenant.githubOrg.toLowerCase() === wanted)) {
      const idx = await promptSelect("You belong to multiple ShipFlow tenants. Pick one:", result.tenants.map((t) => `${t.tenant.displayName} (${t.tenant.githubOrg})`));
      chosen = result.tenants[idx];
    }
    if (!explicitStore)
      process.env.SHIPFLOW_PROFILE = storeForLogin(listStores(), chosen.tenant.githubOrg);
    persistSession(chosen, apiUrl, identity);
    const profile = activeProfile();
    const where = profile ? ` [profile: ${profile}]` : "";
    if (connectedLine)
      console.log(connectedLine);
    console.log(`Signed in as @${process.env.USER ?? "you"} for ${chosen.tenant.displayName} (${apiUrl})${where}.${identity.line}`);
    if (result.tenants.length > 1) {
      console.log("Tip: you belong to multiple tenants — `renaiss-shipflow login --all` signs in to every one, each in its own store;\n" + "  commands then pick the store from the repo's origin owner (`renaiss-shipflow profiles` shows which).");
    }
  }));
}
function captureGitIdentity() {
  try {
    const u = ghUser();
    const email = ghMatchedEmail(u);
    return {
      name: u.name,
      email,
      line: `
Git identity captured: ${u.name} <${email}> — apply per-repo with \`renaiss-shipflow git-identity --fix\`.`
    };
  } catch {
    return { line: "\n⚠️ Could not read the GitHub account's email — run `renaiss-shipflow git-identity --fix` later." };
  }
}
function persistSession(t, apiUrl, identity) {
  saveCredentials({
    jwt: t.token,
    refreshToken: t.refreshToken,
    tenantId: t.tenant.id,
    org: t.tenant.githubOrg,
    expiresAt: Math.floor(Date.now() / 1000) + 24 * 60 * 60
  });
  const cfg = loadConfig();
  cfg.defaultOrg = t.tenant.githubOrg;
  cfg.apiUrl = apiUrl;
  if (identity.name)
    cfg.gitName = identity.name;
  if (identity.email)
    cfg.gitEmail = identity.email;
  saveConfig(cfg);
}
async function pickOrgForTokenConnect(payload, explicitOrg) {
  const picked = pickTokenConnectOrg(payload.orgs, explicitOrg);
  if (picked)
    return picked;
  const candidates = tokenConnectCandidates(payload.orgs);
  if (candidates.length === 0) {
    console.error(`No org to connect: every GitHub org on your account already has the ShipFlow App or a tenant.
` + "Run `renaiss-shipflow login` without --with-gh-token, or name one explicitly with --org <login>.");
    process.exit(1);
  }
  const idx = await promptSelect("Which org should ShipFlow connect with your gh token?", candidates);
  return candidates[idx];
}
async function connectOrgWithGhToken(client, ghToken, org) {
  try {
    const connected = await client.connectWithToken(ghToken, org);
    return { result: connected, line: formatTokenConnectSummary(org, connected.github) };
  } catch (err) {
    if (err instanceof ApiError) {
      const msg = formatTokenConnectError(err.status, err.body);
      if (msg) {
        console.error(msg);
        process.exit(1);
      }
    }
    throw err;
  }
}

// src/commands/git-identity.ts
init_gh();
init_config();
import { execFileSync, execSync as execSync4 } from "node:child_process";
import { hostname } from "node:os";

// src/git-local.ts
import { realpathSync as realpathSync2 } from "node:fs";
import { basename as basename2 } from "node:path";

// src/orca.ts
import { spawnSync as spawnSync2 } from "node:child_process";
import { realpathSync } from "node:fs";
import { basename, resolve as resolve2 } from "node:path";
var ORCA_TIMEOUT_MS = 5000;
var ORCA_MAX_BUFFER = 2 * 1024 * 1024;
function defaultOrcaRunner(args) {
  try {
    const r = spawnSync2("orca", args, {
      timeout: ORCA_TIMEOUT_MS,
      maxBuffer: ORCA_MAX_BUFFER,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"]
    });
    return {
      status: r.status ?? null,
      stdout: typeof r.stdout === "string" ? r.stdout : "",
      stderr: typeof r.stderr === "string" ? r.stderr : ""
    };
  } catch {
    return { status: null, stdout: "", stderr: "" };
  }
}
function defaultGitProbe() {
  try {
    const top = spawnSync2("git", ["rev-parse", "--show-toplevel"], {
      timeout: ORCA_TIMEOUT_MS,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    if (top.status !== 0 || !top.stdout?.trim())
      return null;
    const br = spawnSync2("git", ["rev-parse", "--abbrev-ref", "HEAD"], {
      timeout: ORCA_TIMEOUT_MS,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"]
    });
    const branch = br.status === 0 ? (br.stdout ?? "").trim() : "";
    let defaultBranch;
    try {
      const sym = spawnSync2("git", ["symbolic-ref", "--quiet", "--short", "refs/remotes/origin/HEAD"], {
        timeout: ORCA_TIMEOUT_MS,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      });
      if (sym.status === 0) {
        const m = (sym.stdout ?? "").trim().match(/^[^/]+\/(.+)$/);
        if (m)
          defaultBranch = m[1];
      }
    } catch {
      defaultBranch = originDefaultBranch();
    }
    let originUrl = null;
    try {
      const rem = spawnSync2("git", ["remote", "get-url", "origin"], {
        timeout: ORCA_TIMEOUT_MS,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      });
      if (rem.status === 0 && rem.stdout?.trim()) {
        originUrl = rem.stdout.trim();
      }
    } catch {
      originUrl = null;
    }
    return { topLevel: top.stdout.trim(), branch, defaultBranch, originUrl };
  } catch {
    return null;
  }
}
var customRunner = null;
var customGitProbe = null;
function runOrca(args) {
  return (customRunner ?? defaultOrcaRunner)(args);
}
function probeGit() {
  return (customGitProbe ?? defaultGitProbe)();
}
function isOrcaSyncEnabled(env = process.env) {
  const raw = env.SHIPFLOW_ORCA_SYNC?.trim().toLowerCase();
  if (raw === "false" || raw === "0" || raw === "off" || raw === "no")
    return false;
  if (raw === "true" || raw === "1" || raw === "on" || raw === "yes")
    return true;
  if (env.NODE_ENV === "test" && customRunner === null)
    return false;
  return true;
}
function hasOrcaWorkspaceEnv(env = process.env) {
  return Boolean(env.ORCA_WORKSPACE_ID?.trim() || env.ORCA_WORKTREE_ID?.trim());
}
function hasOrcaRuntimeHint(env = process.env) {
  return hasOrcaWorkspaceEnv(env) || Boolean(env.ORCA_CLI_BIN_DIR?.trim() || env.TERM_PROGRAM === "Orca");
}
function canonicalPath(p) {
  try {
    return realpathSync(p);
  } catch {
    return resolve2(p);
  }
}
function samePath(a, b) {
  if (!a || !b)
    return false;
  return canonicalPath(a) === canonicalPath(b);
}
function pathWithinOrEqual(child, parent) {
  if (!child || !parent)
    return false;
  const c = canonicalPath(child).replace(/\\/g, "/").replace(/\/+$/, "");
  const p = canonicalPath(parent).replace(/\\/g, "/").replace(/\/+$/, "");
  return c === p || c.startsWith(`${p}/`);
}
function parseOrcaWorktreeIdPath(rawId) {
  const trimmed = (rawId ?? "").trim();
  if (!trimmed || trimmed.startsWith("folder:"))
    return null;
  const idx = trimmed.indexOf("::");
  if (idx <= 0 || idx + 2 >= trimmed.length)
    return null;
  return trimmed.slice(idx + 2);
}
function extractLinkedNumber(val) {
  if (typeof val === "number" && Number.isSafeInteger(val) && val > 0)
    return val;
  if (val && typeof val === "object" && "number" in val) {
    const n = val.number;
    if (typeof n === "number" && Number.isSafeInteger(n) && n > 0)
      return n;
  }
  return null;
}
function normalizeBranchRef(branch) {
  const b = (branch ?? "").trim();
  return b.startsWith("refs/heads/") ? b.slice("refs/heads/".length) : b;
}
function gitOriginMatchesRepo(originUrl, repoFullName) {
  const url = (originUrl ?? "").trim();
  if (!url)
    return false;
  const host = url.match(/^(?:[a-z][a-z0-9+.-]*:\/\/)?(?:[^@/]+@)?([^:/]+)[:/]/i)?.[1] ?? "";
  if (host.toLowerCase() !== "github.com")
    return false;
  const m = url.match(/[/:]([^/:]+\/[^/]+?)(?:\.git)?$/);
  return m ? m[1].toLowerCase() === repoFullName.trim().toLowerCase() : false;
}
function orcaWorktreeMatchesRepo(wt, repoFullName) {
  const pid = (wt.projectId ?? "").trim();
  if (pid.toLowerCase().startsWith("github:")) {
    return pid.slice("github:".length).toLowerCase() === repoFullName.trim().toLowerCase();
  }
  return true;
}
function parseOrcaWorktreeJson(stdout) {
  if (!stdout.trim())
    return null;
  try {
    const parsed = JSON.parse(stdout);
    if (parsed?.ok === false)
      return null;
    const wt = parsed?.result?.worktree;
    return wt && typeof wt === "object" ? wt : null;
  } catch {
    return null;
  }
}
function isReusableLoopCheckout(worktreePath, branch) {
  return basename(worktreePath) === "shipflow-loop" || branch === "shipflow-loop/base";
}
function isFixedMainWorkspace(wt) {
  if (wt.isMainWorktree === true)
    return true;
  const name = (wt.displayName ?? "").trim().toLowerCase();
  return (name === "main" || name === "master") && wt.displayNameMode === "fixed";
}
function resolveActiveOrcaTarget(repoFullName, env = process.env) {
  if (!isOrcaSyncEnabled(env) || !hasOrcaWorkspaceEnv(env))
    return null;
  const rawId = env.ORCA_WORKTREE_ID?.trim() || env.ORCA_WORKSPACE_ID?.trim() || "";
  const isFolder = rawId.startsWith("folder:");
  const git = probeGit();
  if (!git)
    return null;
  if (!gitOriginMatchesRepo(git.originUrl, repoFullName))
    return null;
  if (isReusableLoopCheckout(git.topLevel, git.branch))
    return null;
  if (isDefaultOrDetachedBranch(git.branch, git.defaultBranch))
    return null;
  if (!isFolder) {
    const envPath = parseOrcaWorktreeIdPath(rawId);
    if (!envPath || !samePath(git.topLevel, envPath))
      return null;
  }
  const cur = runOrca(["worktree", "current", "--json"]);
  if (cur.status !== 0)
    return null;
  const wt = parseOrcaWorktreeJson(cur.stdout);
  if (!wt)
    return null;
  if (isFolder || (wt.id ?? "").startsWith("folder:")) {
    if (!wt.path?.trim() || !pathWithinOrEqual(git.topLevel, wt.path))
      return null;
    return { kind: "folder", worktree: wt };
  }
  if (!orcaWorktreeMatchesRepo(wt, repoFullName))
    return null;
  if (isFixedMainWorkspace(wt))
    return null;
  return { kind: "git", worktree: wt };
}
function githubIssueUrl(repoFullName, issueNumber) {
  return `https://github.com/${repoFullName}/issues/${issueNumber}`;
}
function githubPrUrl(repoFullName, prNumber) {
  return `https://github.com/${repoFullName}/pull/${prNumber}`;
}
function syncOrcaIssueClaimed(params, env = process.env) {
  try {
    if (!Number.isSafeInteger(params.issueNumber) || params.issueNumber <= 0)
      return false;
    const target = resolveActiveOrcaTarget(params.repo, env);
    if (!target)
      return false;
    const existingIssue = extractLinkedNumber(target.worktree.linkedIssue);
    if (existingIssue !== null && existingIssue !== params.issueNumber) {
      return false;
    }
    const url = params.issueUrl?.trim() || githubIssueUrl(params.repo, params.issueNumber);
    runOrca(["reference", "add", url, "--worktree", "current", "--json"]);
    const setArgs = target.kind === "folder" ? ["worktree", "set", "--worktree", "current", "--workspace-status", "in-progress", "--json"] : ["worktree", "set", "--worktree", "current", "--issue", String(params.issueNumber), "--workspace-status", "in-progress", "--json"];
    return runOrca(setArgs).status === 0;
  } catch {
    return false;
  }
}
function syncOrcaIssueEscalated(params, env = process.env) {
  try {
    if (!Number.isSafeInteger(params.issueNumber) || params.issueNumber <= 0)
      return false;
    const target = resolveActiveOrcaTarget(params.repo, env);
    if (!target)
      return false;
    const existingIssue = extractLinkedNumber(target.worktree.linkedIssue);
    if (existingIssue !== null && existingIssue !== params.issueNumber) {
      return false;
    }
    if (existingIssue === null) {
      runOrca(["reference", "add", githubIssueUrl(params.repo, params.issueNumber), "--worktree", "current", "--json"]);
    }
    const cat = params.category?.trim();
    const comment = `Needs human${cat ? ` (${cat})` : ""} on #${params.issueNumber}`;
    const setArgs = ["worktree", "set", "--worktree", "current"];
    if (target.kind === "git" && existingIssue === null) {
      setArgs.push("--issue", String(params.issueNumber));
    }
    setArgs.push("--comment", comment, "--unread", "--json");
    return runOrca(setArgs).status === 0;
  } catch {
    return false;
  }
}
function syncOrcaPrOpened(params, env = process.env) {
  try {
    if (!Number.isSafeInteger(params.prNumber) || params.prNumber <= 0)
      return false;
    const target = resolveActiveOrcaTarget(params.repo, env);
    if (!target)
      return false;
    const existingPr = extractLinkedNumber(target.worktree.linkedPR);
    if (existingPr !== null && existingPr !== params.prNumber) {
      return false;
    }
    const existingIssue = extractLinkedNumber(target.worktree.linkedIssue);
    const validIssue = typeof params.issueNumber === "number" && Number.isSafeInteger(params.issueNumber) && params.issueNumber > 0 ? params.issueNumber : undefined;
    if (existingIssue !== null && existingIssue !== validIssue) {
      return false;
    }
    const canLinkIssue = validIssue !== undefined && (existingIssue === null || existingIssue === validIssue);
    const urls = [];
    if (canLinkIssue && existingIssue === null) {
      urls.push(githubIssueUrl(params.repo, validIssue));
    }
    urls.push(params.prUrl?.trim() || githubPrUrl(params.repo, params.prNumber));
    runOrca(["reference", "add", ...urls, "--worktree", "current", "--json"]);
    const setArgs = ["worktree", "set", "--worktree", "current"];
    if (target.kind === "git") {
      setArgs.push("--pr", String(params.prNumber));
      if (canLinkIssue && existingIssue === null) {
        setArgs.push("--issue", String(validIssue));
      }
    }
    setArgs.push("--workspace-status", "in-review", "--json");
    return runOrca(setArgs).status === 0;
  } catch {
    return false;
  }
}
function syncOrcaPrMerged(params, env = process.env) {
  try {
    if (!Number.isSafeInteger(params.prNumber) || params.prNumber <= 0)
      return false;
    if (!isOrcaSyncEnabled(env) || !hasOrcaRuntimeHint(env))
      return false;
    const git = probeGit();
    const cleanHead = normalizeBranchRef(params.headBranch);
    const validHead = Boolean(cleanHead) && !isDefaultOrDetachedBranch(cleanHead, git?.defaultBranch);
    if (hasOrcaWorkspaceEnv(env)) {
      const target = resolveActiveOrcaTarget(params.repo, env);
      if (target) {
        const linkedPr = extractLinkedNumber(target.worktree.linkedPR);
        const wtBranch2 = normalizeBranchRef(target.worktree.branch);
        const prConflict = linkedPr !== null && linkedPr !== params.prNumber;
        const matchesCurrent = !prConflict && (linkedPr === params.prNumber || validHead && wtBranch2 === cleanHead);
        if (matchesCurrent) {
          return runOrca([
            "worktree",
            "set",
            "--worktree",
            "current",
            "--workspace-status",
            "completed",
            "--read",
            "--json"
          ]).status === 0;
        }
      }
    }
    if (!validHead)
      return false;
    const sel = `branch:${cleanHead}`;
    const shown = runOrca(["worktree", "show", "--worktree", sel, "--json"]);
    if (shown.status !== 0)
      return false;
    const wt = parseOrcaWorktreeJson(shown.stdout);
    if (!wt || isFixedMainWorkspace(wt) || !orcaWorktreeMatchesRepo(wt, params.repo))
      return false;
    const wtBranch = normalizeBranchRef(wt.branch);
    if (wtBranch && isDefaultOrDetachedBranch(wtBranch, git?.defaultBranch))
      return false;
    const wtPr = extractLinkedNumber(wt.linkedPR);
    if (wtPr !== null && wtPr !== params.prNumber)
      return false;
    const exactSelector = wt.id ? `id:${wt.id}` : sel;
    return runOrca([
      "worktree",
      "set",
      "--worktree",
      exactSelector,
      "--workspace-status",
      "completed",
      "--read",
      "--json"
    ]).status === 0;
  } catch {
    return false;
  }
}
function isOrcaManagedWorktreePath(worktreePath, env = process.env) {
  if (!worktreePath)
    return false;
  const normalized = worktreePath.replace(/\\/g, "/").replace(/\/+$/, "");
  if (normalized.includes("/.worktrees/") || normalized.endsWith("/.worktrees") || normalized.includes("/.claude/worktrees/") || normalized.endsWith("/.claude/worktrees")) {
    return false;
  }
  if (normalized.includes("/orca/workspaces/"))
    return true;
  const envPath = parseOrcaWorktreeIdPath(env.ORCA_WORKTREE_ID ?? env.ORCA_WORKSPACE_ID);
  if (envPath && samePath(worktreePath, envPath))
    return true;
  if (!isOrcaSyncEnabled(env) || !hasOrcaRuntimeHint(env))
    return false;
  try {
    const shown = runOrca(["worktree", "show", "--worktree", `path:${worktreePath}`, "--json"]);
    if (shown.status !== 0)
      return false;
    const wt = parseOrcaWorktreeJson(shown.stdout);
    return Boolean(wt?.id);
  } catch {
    return false;
  }
}

// src/git-local.ts
init_sh();
function parseWorktrees(porcelain) {
  const records = [];
  let cur = null;
  const flush = () => {
    if (cur)
      records.push({ ...cur, isMain: records.length === 0 });
  };
  for (const raw of porcelain.split(`
`)) {
    const line = raw.trim();
    if (line.startsWith("worktree ")) {
      flush();
      cur = { path: line.slice("worktree ".length).trim(), branch: null };
    } else if (line.startsWith("branch ") && cur) {
      cur.branch = line.slice("branch ".length).trim();
    }
  }
  flush();
  return records;
}
function cleanupMergedLocalBranch(headBranch) {
  if (!headBranch)
    return;
  try {
    const worktrees = parseWorktrees(_exec("git worktree list --porcelain").toString());
    const held = worktrees.find((w) => w.branch === `refs/heads/${headBranch}`);
    if (held) {
      try {
        const currentTop = _exec("git rev-parse --show-toplevel").toString().trim();
        const isReusableLoopWorktree = basename2(held.path) === "shipflow-loop";
        const isCurrentCwd = (() => {
          try {
            return realpathSync2(held.path) === realpathSync2(currentTop);
          } catch {
            return held.path === currentTop;
          }
        })();
        const isOrcaWorktree = isOrcaManagedWorktreePath(held.path);
        if (!held.isMain && !isReusableLoopWorktree && !isCurrentCwd && !isOrcaWorktree) {
          _exec(`git worktree remove --force ${shellQuote(held.path)}`, { stdio: "ignore" });
        } else {
          _exec(`git -C ${shellQuote(held.path)} checkout --detach`, { stdio: "ignore" });
        }
      } catch {}
    }
    _exec(`git branch -D ${shellQuote(headBranch)}`, { stdio: "ignore" });
    _exec("git worktree prune", { stdio: "ignore" });
  } catch {}
}
var GC_BRANCH_PREFIXES = [
  "fix/",
  "feat/",
  "docs/",
  "perf/",
  "chore/",
  "shipflow-loop/"
];
function isProtectedGcBranch(name) {
  if (!name)
    return true;
  if (name === "main" || name === "release")
    return true;
  if (name.startsWith("release/") || name.startsWith("backup/"))
    return true;
  return false;
}
function isGcCandidateBranch(name) {
  if (isProtectedGcBranch(name))
    return false;
  return GC_BRANCH_PREFIXES.some((p) => name.startsWith(p));
}
var GC_MAX_BRANCHES = 20;
function localGcCandidates() {
  try {
    const out = _exec("git for-each-ref --sort=committerdate --format='%(refname:short) %(objectname)' refs/heads/").toString();
    const tips = [];
    for (const line of out.split(`
`)) {
      const m = line.trim().match(/^(\S+) ([0-9a-f]{40}(?:[0-9a-f]{24})?)$/);
      if (!m)
        continue;
      const name = m[1];
      if (!isGcCandidateBranch(name))
        continue;
      tips.push({ name, tip: m[2] });
    }
    if (tips.length <= GC_MAX_BRANCHES)
      return tips;
    for (let i = tips.length - 1;i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tips[i], tips[j]] = [tips[j], tips[i]];
    }
    return tips.slice(0, GC_MAX_BRANCHES);
  } catch {
    return [];
  }
}
function localRepoMatches(repoFullName) {
  try {
    const url = _exec("git remote get-url origin").toString().trim();
    const host = url.match(/^(?:[a-z][a-z0-9+.-]*:\/\/)?(?:[^@/]+@)?([^:/]+)[:/]/i)?.[1] ?? "";
    if (host.toLowerCase() !== "github.com")
      return false;
    const m = url.match(/[/:]([^/:]+\/[^/]+?)(?:\.git)?$/);
    return m ? m[1].toLowerCase() === repoFullName.toLowerCase() : false;
  } catch {
    return false;
  }
}
function localBranchExists(branch) {
  try {
    _exec(`git rev-parse --verify --quiet refs/heads/${shellQuote(branch)}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
function isAncestorOfMergedHead(tip, mergedHeadOid) {
  try {
    _exec(`git merge-base --is-ancestor ${shellQuote(tip)} ${shellQuote(mergedHeadOid)}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
function branchWorktreeDirty(branch) {
  try {
    const worktrees = parseWorktrees(_exec("git worktree list --porcelain").toString());
    const held = worktrees.find((w) => w.branch === `refs/heads/${branch}`);
    if (!held)
      return false;
    return _exec(`git -C ${shellQuote(held.path)} status --porcelain`).toString().trim() !== "";
  } catch {
    return true;
  }
}
function planMergedBranchGc(branches, mergedByHead) {
  const plan = { clean: [], unpushed: [] };
  for (const b of branches) {
    const pr = mergedByHead.get(b.name);
    if (!pr)
      continue;
    if (pr.headRefOid === b.tip)
      plan.clean.push({ name: b.name, prNumber: pr.number });
    else
      plan.unpushed.push({ name: b.name, prNumber: pr.number });
  }
  return plan;
}
var MACHINE_DOMAIN_SUFFIXES = [".local", ".ts.net", ".lan", ".internal"];
function suspiciousCommitEmail(email, hostname) {
  const e = email.trim().toLowerCase();
  if (!e || !e.includes("@"))
    return "empty or malformed";
  const domain = e.split("@")[1];
  if (domain === "localhost")
    return 'machine-derived domain "localhost"';
  for (const suf of MACHINE_DOMAIN_SUFFIXES) {
    if (domain.endsWith(suf))
      return `machine-derived domain "${domain}"`;
  }
  const h = hostname.trim().toLowerCase();
  if (h && (domain === h || domain.startsWith(h + "."))) {
    return `domain matches this machine's hostname ("${domain}")`;
  }
  return null;
}
function findSuspiciousEmails(emails, hostname) {
  const seen = new Set;
  const out = [];
  for (const email of emails) {
    const key = email.trim().toLowerCase();
    if (seen.has(key))
      continue;
    seen.add(key);
    const reason = suspiciousCommitEmail(email, hostname);
    if (reason)
      out.push(`${email} — ${reason}`);
  }
  return out;
}
function isDefaultOrDetachedBranch(branch, repoDefaultBranch) {
  const b = (branch ?? "").trim();
  if (!b || b === "HEAD")
    return true;
  if (b === "main" || b === "master" || b === "develop" || b === "trunk" || b === "release")
    return true;
  if (b.startsWith("release/") || b.startsWith("backup/"))
    return true;
  if (repoDefaultBranch && b === repoDefaultBranch.trim())
    return true;
  return false;
}
function currentLocalBranch() {
  try {
    return _exec("git rev-parse --abbrev-ref HEAD").toString().trim();
  } catch {
    return "";
  }
}
function originDefaultBranch() {
  try {
    const ref = _exec("git symbolic-ref --quiet --short refs/remotes/origin/HEAD").toString().trim();
    const m = ref.match(/^[^/]+\/(.+)$/);
    return m ? m[1] : undefined;
  } catch {
    return;
  }
}
function recordBranchIssue(issueNumber, branch) {
  if (!Number.isInteger(issueNumber) || issueNumber <= 0)
    return false;
  const target = (branch ?? currentLocalBranch()).trim();
  if (isDefaultOrDetachedBranch(target, originDefaultBranch()))
    return false;
  try {
    _exec(`git config --local ${shellQuote(`branch.${target}.shipflowIssue`)} ${shellQuote(String(issueNumber))}`, { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}
function readBranchIssue(branch) {
  const target = (branch ?? currentLocalBranch()).trim();
  if (isDefaultOrDetachedBranch(target, originDefaultBranch()))
    return;
  try {
    const raw = _exec(`git config --local --get ${shellQuote(`branch.${target}.shipflowIssue`)}`).toString().trim();
    if (!/^\d+$/.test(raw))
      return;
    const n = parseInt(raw, 10);
    return Number.isSafeInteger(n) && n > 0 ? n : undefined;
  } catch {
    return;
  }
}

// src/commands/git-identity.ts
init_helpers();
var git = (args) => {
  try {
    return execSync4(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "";
  }
};
function registerGitIdentityCommand(program2) {
  program2.command("git-identity").description("Show (or --fix) the git identity used for commits — a machine-derived user.email gets deployments blocked as unmatched").option("--fix", "Set a REPO-LOCAL user.name/user.email from the GitHub account (login-captured, else live)").option("--email <email>", "Override the email used by --fix").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((opts) => {
    const effectiveEmail = git("config user.email");
    const effectiveName = git("config user.name");
    const host = hostname();
    const problem = suspiciousCommitEmail(effectiveEmail, host);
    if (!opts.fix) {
      emit(opts, { name: effectiveName || null, email: effectiveEmail || null, suspicious: problem }, () => {
        console.log(`user.name:  ${effectiveName || "(unset)"}`);
        console.log(`user.email: ${effectiveEmail || "(unset)"}`);
        if (problem) {
          console.log(`⚠️ ${problem} — forges can't match this to a GitHub account (deployments get blocked).`);
          console.log("Fix with: renaiss-shipflow git-identity --fix");
          process.exit(1);
        }
      });
      return;
    }
    const cfg = loadConfig();
    let name = cfg.gitName ?? "";
    let email = opts.email ?? cfg.gitEmail ?? "";
    if (!email || !name) {
      try {
        const u = ghUser();
        name = name || u.name;
        email = email || ghMatchedEmail(u);
        cfg.gitName = cfg.gitName ?? name;
        cfg.gitEmail = cfg.gitEmail ?? email;
        saveConfig(cfg);
      } catch {
        console.error("No stored identity and `gh api user` failed — run `renaiss-shipflow login` first or pass --email.");
        process.exit(1);
      }
    }
    name = name.trim();
    email = email.trim();
    if (!name || !email) {
      console.error(`Refusing to set an incomplete identity (name=${JSON.stringify(name)}, email=${JSON.stringify(email)}). Pass --email and ensure the GitHub account has a name, or run \`renaiss-shipflow login\`.`);
      process.exit(1);
    }
    execFileSync("git", ["config", "user.name", name]);
    execFileSync("git", ["config", "user.email", email]);
    emit(opts, { fixed: true, name, email }, () => console.log(`Repo-local git identity set: ${name} <${email}>`));
  }));
}

// src/commands/init.ts
init_config();
init_project();
init_prompts();
init_helpers();
import { resolve as resolve3 } from "node:path";
function registerInitCommand(program2) {
  program2.command("init").description("Link the current repo to a ShipFlow project").action(runAction(async () => {
    const { creds, client } = loadJwtCtx(program2);
    const root = getCwdRepoRoot();
    const remote = getCwdRemote();
    if (!root || !remote) {
      console.error("Not in a git repo with a github.com origin remote.");
      process.exit(1);
    }
    const lookup = await client.getRepoByFullName(creds.org, remote.owner, remote.repo);
    if (!lookup.projects?.length) {
      console.error(`Repo ${remote.owner}/${remote.repo} is not in any project on this org.`);
      console.error("Add it via the dashboard first, then re-run init.");
      process.exit(1);
    }
    const chosen = lookup.projects.length === 1 ? lookup.projects[0] : lookup.projects[await promptSelect("Pick a project to link:", lookup.projects.map((p) => p.name))];
    const cache = loadProjectCache();
    cache[projectCacheKeyForRepoPath(resolve3(root))] = {
      projectId: chosen.id,
      projectName: chosen.name,
      org: creds.org,
      tenantId: creds.tenantId
    };
    saveProjectCache(cache);
    console.log(`Linked ${remote.owner}/${remote.repo} → ${chosen.name}.`);
  }));
}

// src/commands/status.ts
init_helpers();
function registerStatusCommand(program2) {
  program2.command("status").description("Show ShipFlow status for the current project").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client, project } = await loadCtx(program2);
    const status = await client.getProjectStatus(creds.org, project.projectId);
    emit(opts, { project, status }, () => {
      console.log(`Project: ${project.projectName}`);
      console.log(`Repo:    ${project.repoFullName}`);
      console.log(`Org:     ${project.org}`);
      const recent = status.recentWorkflows ?? [];
      console.log(`Recent workflows: ${recent.length}`);
      const summaries = status.latestSummaries ?? {};
      const rows = Object.entries(summaries).map(([k, v]) => {
        const summary = v?.data?.exec_summary || v?.summary || "(no summary)";
        return [k, String(summary).split(`
`)[0]];
      });
      if (rows.length) {
        console.log("");
        for (const l of renderTable(["Workflow", "Latest summary"], rows))
          console.log(`  ${l}`);
      }
    }, { pretty: true });
  }));
}

// src/commands/version.ts
init_config();
init_helpers();
import { readdirSync as readdirSync3, readFileSync as readFileSync2 } from "node:fs";
import { join as join3 } from "node:path";
import { homedir as homedir3 } from "node:os";
init_client();

// src/cli-drift.ts
init_sh();
import { execSync as execSync5 } from "node:child_process";
import { createRequire as createRequire2 } from "node:module";
import { existsSync as existsSync2, readdirSync as readdirSync2, realpathSync as realpathSync3 } from "node:fs";
import { homedir as homedir2 } from "node:os";
import { join as join2 } from "node:path";
import { fileURLToPath } from "node:url";
var CLI_PACKAGE = "@renaiss-shipflow/cli";
var DEFAULT_REGISTRY = "https://registry.npmjs.org";
var REGISTRY_TIMEOUT_MS = 8000;
var DRIFT_STALE_EXIT_CODE = 9;
var MAIN_CLI_PACKAGE_SPEC = "origin/main:apps/renaissshipflow-cli/package.json";
var MAIN_CLI_SHOW_TIMEOUT_MS = 8000;
function parseSemver(v) {
  if (typeof v !== "string")
    return null;
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/.exec(v.trim());
  if (!m)
    return null;
  return { core: [parseInt(m[1], 10), parseInt(m[2], 10), parseInt(m[3], 10)], prerelease: m[4] ?? null };
}
function comparePrerelease(a, b) {
  const fa = a.split("."), fb = b.split(".");
  for (let i = 0;i < Math.max(fa.length, fb.length); i++) {
    const x = fa[i], y = fb[i];
    if (x === undefined)
      return -1;
    if (y === undefined)
      return 1;
    if (x === y)
      continue;
    const nx = /^\d+$/.test(x), ny = /^\d+$/.test(y);
    if (nx && ny)
      return Number(x) < Number(y) ? -1 : 1;
    if (nx !== ny)
      return nx ? -1 : 1;
    return x < y ? -1 : 1;
  }
  return 0;
}
function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  if (!pa || !pb)
    return 0;
  for (let i = 0;i < 3; i++) {
    if (pa.core[i] !== pb.core[i])
      return pa.core[i] < pb.core[i] ? -1 : 1;
  }
  if (pa.prerelease && !pb.prerelease)
    return -1;
  if (!pa.prerelease && pb.prerelease)
    return 1;
  if (pa.prerelease && pb.prerelease)
    return comparePrerelease(pa.prerelease, pb.prerelease);
  return 0;
}
function classifyDrift(installed, registryLatest) {
  if (!parseSemver(installed) || !parseSemver(registryLatest))
    return "unknown";
  const cmp = compareSemver(installed, registryLatest);
  return cmp === 0 ? "current" : cmp < 0 ? "stale" : "ahead";
}
function classifyPublishLag(main, npm) {
  if (!parseSemver(main) || !parseSemver(npm))
    return "unknown";
  const cmp = compareSemver(main, npm);
  return cmp === 0 ? "in-sync" : cmp > 0 ? "main-ahead" : "npm-ahead";
}
function buildPublishLag(main, npm, error) {
  const status = classifyPublishLag(main, npm);
  return { main, npm, status, error: status === "unknown" ? error ?? "unparseable version" : null };
}
var LAUNCHER_CACHE_SEGMENT = "/.shipflow/cli/";
function detectChannel(realBinPath, opts = {}) {
  if (!realBinPath)
    return "unknown";
  const p = realBinPath.replace(/\\/g, "/");
  if (p.includes("/.claude/plugins/cache/"))
    return "plugin-launcher";
  const custom = opts.stateDir ? `${opts.stateDir.replace(/\\/g, "/").replace(/\/+$/, "")}/cli/` : null;
  if (p.includes(LAUNCHER_CACHE_SEGMENT) || custom && p.includes(custom))
    return "launcher-cache";
  if (p.includes("/node_modules/@renaiss-shipflow/cli/"))
    return "npm-global";
  return "unknown";
}
var channelCache;
function resolveCliChannel() {
  if (channelCache !== undefined)
    return channelCache;
  let real = null;
  for (const candidate of [process.argv[1], fileURLToPath(import.meta.url)]) {
    if (!candidate)
      continue;
    try {
      real = realpathSync3(candidate);
      break;
    } catch {}
  }
  channelCache = detectChannel(real, { stateDir: process.env.SHIPFLOW_STATE_DIR ?? null });
  return channelCache;
}
var PLUGIN_CACHE_BASE = join2(homedir2(), ".claude", "plugins", "cache", "renaissshipflow", "shipflow");
function resolveLauncherUpdater(cacheBase = PLUGIN_CACHE_BASE) {
  try {
    const dirs = readdirSync2(cacheBase).filter((d) => /^\d/.test(d)).sort(compareSemver);
    for (let i = dirs.length - 1;i >= 0; i--) {
      const p = join2(cacheBase, dirs[i], "bin", "shipflow-cli-update");
      if (existsSync2(p))
        return p;
    }
  } catch {}
  return null;
}
var require_ = createRequire2(import.meta.url);
function cliVersion() {
  try {
    return require_("../package.json").version;
  } catch {
    return "unknown";
  }
}
function cliProvenance() {
  return { version: cliVersion(), channel: resolveCliChannel() };
}
function withProvenance(payload) {
  return { ...payload, cli: cliProvenance() };
}
var SAFE_VERSION_SPEC = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
function safeVersionSpec(v) {
  if (typeof v !== "string")
    return null;
  const t = v.trim();
  return SAFE_VERSION_SPEC.test(t) ? t : null;
}
function displayVersion(v) {
  return safeVersionSpec(v) ?? JSON.stringify(v.length > 40 ? `${v.slice(0, 40)}…` : v);
}
function remediationCommand(channel, target, updaterPath = null) {
  if (!target)
    return null;
  if (channel === "plugin-launcher")
    return "claude plugin update shipflow@renaissshipflow";
  if (channel === "launcher-cache")
    return updaterPath ? `${shellQuote(updaterPath)} --force` : null;
  if (channel !== "npm-global")
    return null;
  const version = safeVersionSpec(target);
  return version ? `npm i -g ${CLI_PACKAGE}@${version}` : null;
}
function buildRemediation(drift, channel, target, pollWindowSeconds, updaterPath = null) {
  const needed = drift === "stale";
  const command = needed ? remediationCommand(channel, target, updaterPath) : null;
  const note = !needed ? "no upgrade needed" : command ? "run the command, then RE-READ `renaiss-shipflow --version` — npm exits 0 on the no-op path" : channel === "launcher-cache" ? "launcher-managed copy under the ShipFlow state dir, but no plugin-cached `bin/shipflow-cli-update` was found — reinstall the plugin; `npm i -g` would NOT fix this binary" : channel === "unknown" ? "channel unknown (dev checkout?) — upgrade by hand, do not assume npm -g owns this binary" : `registry returned no usable version (${target ? displayVersion(target) : "none"}) — refusing to build a command from it; upgrade by hand`;
  return { needed, channel, command, pollWindowSeconds, note };
}
function driftExitCode(drift) {
  return drift === "stale" ? DRIFT_STALE_EXIT_CODE : 0;
}
function registryDistTagsUrl(pkg, registry, nonce) {
  return `${registry.replace(/\/+$/, "")}/-/package/${encodeURIComponent(pkg)}/dist-tags?_cb=${encodeURIComponent(nonce)}`;
}
async function fetchRegistryLatest(opts = {}) {
  const pkg = opts.pkg ?? CLI_PACKAGE;
  const registry = opts.registry ?? process.env.SHIPFLOW_NPM_REGISTRY ?? DEFAULT_REGISTRY;
  const timeoutMs = opts.timeoutMs ?? REGISTRY_TIMEOUT_MS;
  const fetchImpl = opts.fetchImpl ?? fetch;
  const nonce = opts.nonce ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    const res = await fetchImpl(registryDistTagsUrl(pkg, registry, nonce), {
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "cache-control": "no-cache", pragma: "no-cache", accept: "application/json" }
    });
    if (!res.ok)
      return { package: pkg, latest: null, error: `HTTP ${res.status}` };
    const tags = await res.json();
    const latest = typeof tags?.latest === "string" ? tags.latest : null;
    return { package: pkg, latest, error: latest ? null : "registry returned no `latest` dist-tag" };
  } catch (e) {
    return { package: pkg, latest: null, error: e instanceof Error ? e.message : String(e) };
  }
}
var mainCliExec = execSync5;
function readMainCliVersion(opts = {}) {
  const exec = opts.exec ?? mainCliExec;
  try {
    const raw = exec(`git show ${MAIN_CLI_PACKAGE_SPEC}`, {
      encoding: "utf8",
      timeout: MAIN_CLI_SHOW_TIMEOUT_MS,
      stdio: ["ignore", "pipe", "pipe"]
    });
    const text = (typeof raw === "string" ? raw : raw.toString()).trim();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      return { version: null, error: "origin/main CLI package.json is not valid JSON" };
    }
    const version = parsed && typeof parsed === "object" && typeof parsed.version === "string" ? parsed.version : null;
    if (!version)
      return { version: null, error: "origin/main CLI package.json has no string `version`" };
    return { version, error: null };
  } catch (e) {
    const err = e;
    const stderr = err.stderr ? String(err.stderr).trim() : "";
    return { version: null, error: stderr || (e instanceof Error ? e.message : String(e)) };
  }
}
function driftWarnings(input) {
  const { cli, plugin, registryLatest, registryError, drift, channel, updaterPath = null, publishLag = null } = input;
  const out = [];
  if (plugin && plugin !== cli) {
    out.push(`plugin ${plugin} ≠ cli ${cli} — they are lockstep-versioned, so one lags; run /shipflow-update.`);
  }
  if (drift === "stale" && registryLatest) {
    const cmd = remediationCommand(channel, registryLatest, updaterPath);
    out.push(`cli ${cli} is BEHIND npm latest ${displayVersion(registryLatest)} (channel: ${channel}) — stale verdicts under-report blockers; ` + (cmd ? `upgrade: ${cmd}, then re-read --version.` : `no automatic remediation for channel ${channel} — upgrade by hand; do NOT assume npm -g owns this binary.`));
  }
  if (registryLatest && plugin && compareSemver(plugin, registryLatest) < 0) {
    out.push(`plugin ${plugin} is behind npm latest ${displayVersion(registryLatest)} — run /shipflow-update (skill docs lag the CLI).`);
  }
  if (drift === "ahead" && registryLatest) {
    out.push(`cli ${cli} is AHEAD of npm latest ${displayVersion(registryLatest)} — unpublished build (local/dev checkout or a publish still in flight).`);
  }
  if (drift === "unknown") {
    out.push(`drift UNKNOWN — registry probe failed (${registryError ?? "unparseable version"}); treat merge verdicts as unverified.`);
  }
  if (publishLag?.status === "main-ahead" && publishLag.main && publishLag.npm) {
    out.push(`origin/main CLI ${displayVersion(publishLag.main)} is AHEAD of npm latest ${displayVersion(publishLag.npm)} — unpublished on the registry (alarm only; not a drift gate).`);
  }
  return out;
}

// src/commands/version.ts
function installedPluginVersion(cacheBase = join3(homedir3(), ".claude", "plugins", "cache", "renaissshipflow", "shipflow")) {
  try {
    const versions = readdirSync3(cacheBase).map((dir) => {
      try {
        const j = JSON.parse(readFileSync2(join3(cacheBase, dir, ".claude-plugin", "plugin.json"), "utf8"));
        return j.version || dir;
      } catch {
        return dir;
      }
    }).filter((v) => /^\d/.test(v));
    if (!versions.length)
      return null;
    return versions.sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).at(-1) ?? null;
  } catch {
    return null;
  }
}
async function probeGitHubCredential(apiUrl) {
  const auth = resolveAuthToken();
  const creds = loadCredentials();
  if (!auth || !creds)
    return null;
  let timer;
  try {
    const client = new ShipFlowClient({ baseUrl: apiUrl, ...buildClientAuth(auth, creds) });
    const org = await Promise.race([
      client.getOrg("default"),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error("timed out after 8s")), 8000);
      })
    ]);
    return { line: formatGitHubCredentialLine(org.github), github: org.github };
  } catch (e) {
    const error = e instanceof Error ? e.message : String(e);
    return { line: `unknown (${error})`, error };
  } finally {
    if (timer)
      clearTimeout(timer);
  }
}
async function probeServer(apiUrl) {
  try {
    const res = await fetch(`${apiUrl}/api/v1/version`, { signal: AbortSignal.timeout(8000) });
    return res.ok ? await res.json() : { error: `HTTP ${res.status}` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
}
function buildIdentityCell(v) {
  return v.error ? `unreachable (${v.error})` : `${v.version ? `${v.version} · ` : ""}${(v.revision || "unknown").slice(0, 12)}${v.dirty ? "+dirty" : ""}${v.buildTime ? ` · built ${v.buildTime}` : ""}`;
}
var GATEWAYS = [
  { name: "discord", flag: "discordUrl", env: "SHIPFLOW_DISCORD_URL" },
  { name: "slack", flag: "slackUrl", env: "SHIPFLOW_SLACK_URL" },
  { name: "telegram", flag: "telegramUrl", env: "SHIPFLOW_TELEGRAM_URL" },
  { name: "whatsapp", flag: "whatsappUrl", env: "SHIPFLOW_WHATSAPP_URL" }
];
function resolveGatewayUrl(flagUrl, envVar) {
  return flagUrl || process.env[envVar] || undefined;
}
var INVALID_GATEWAY_URL = "<invalid url>";
function parseGatewayUrl(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return null;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:" || !u.hostname)
    return null;
  u.username = "";
  u.password = "";
  u.search = "";
  u.hash = "";
  const display = u.pathname === "/" ? `${u.origin}/` : `${u.origin}/…`;
  u.pathname = `${u.pathname.replace(/\/+$/, "")}/health`;
  return { display, probe: u.toString() };
}
function isTimeout(e) {
  const name = e?.name;
  return name === "TimeoutError" || name === "AbortError";
}
function pickVersionInfo(body) {
  const b = body && typeof body === "object" ? body : {};
  const out = {};
  if (typeof b.version === "string")
    out.version = b.version;
  if (typeof b.revision === "string")
    out.revision = b.revision;
  if (typeof b.dirty === "boolean")
    out.dirty = b.dirty;
  if (typeof b.buildTime === "string")
    out.buildTime = b.buildTime;
  if (typeof b.goVersion === "string")
    out.goVersion = b.goVersion;
  return out;
}
async function probeGateway(rawUrl) {
  const target = parseGatewayUrl(rawUrl);
  if (!target)
    return { url: INVALID_GATEWAY_URL, error: "invalid url" };
  const url = target.display;
  let res;
  try {
    res = await fetch(target.probe, { signal: AbortSignal.timeout(8000) });
  } catch (e) {
    return { url, error: isTimeout(e) ? "timeout" : "connection failed" };
  }
  if (!res.ok)
    return { url, error: `HTTP ${res.status}` };
  try {
    return { url, ...pickVersionInfo(await res.json()) };
  } catch (e) {
    return { url, error: isTimeout(e) ? "timeout" : "invalid response" };
  }
}
function registerVersionCommand(program2, cliVersion2) {
  const cmd = program2.command("version").description("Show ShipFlow component versions: CLI, installed plugin/skill, the server build, and CLI drift vs the npm registry's latest").option("--api-url <url>", "Override the server URL for the build probe").option("--check", `Exit ${driftExitCode("stale")} when the installed CLI is BEHIND the registry (0 otherwise) — the loop's drift gate`).option("--json", "Output JSON").option("--yaml", "Output YAML");
  for (const g of GATEWAYS)
    cmd.option(`--${g.name}-url <url>`, `Override the ${g.name} gateway URL for the version probe`);
  cmd.action(runAction(async (opts, self) => {
    const cli = cliVersion2;
    const plugin = installedPluginVersion();
    const apiUrl = resolveApiUrl(subcommandFlag(self, "apiUrl"));
    const configuredGateways = GATEWAYS.map((g) => ({ name: g.name, url: resolveGatewayUrl(opts[g.flag], g.env) })).filter((g) => Boolean(g.url));
    const [server, registry, githubCred, gatewayProbes] = await Promise.all([
      probeServer(apiUrl),
      fetchRegistryLatest(),
      probeGitHubCredential(apiUrl),
      Promise.all(configuredGateways.map((g) => probeGateway(g.url)))
    ]);
    const gateways = {};
    configuredGateways.forEach((g, i) => {
      gateways[g.name] = gatewayProbes[i];
    });
    const drift = classifyDrift(cli, registry.latest);
    const channel = resolveCliChannel();
    const updaterPath = channel === "launcher-cache" ? resolveLauncherUpdater() : null;
    const remediation = buildRemediation(drift, channel, registry.latest, resolveCliDriftPollSeconds(), updaterPath);
    const mainCli = readMainCliVersion();
    const publishLag = buildPublishLag(mainCli.version, registry.latest, mainCli.error ?? registry.error);
    const warnings = driftWarnings({ cli, plugin, registryLatest: registry.latest, registryError: registry.error, drift, channel, updaterPath, publishLag });
    const github = githubCred ? { ...githubCred.github, line: githubCred.line, ...githubCred.error ? { error: githubCred.error } : {} } : null;
    emit(opts, { cli, plugin, server: { url: apiUrl, ...server }, registry, drift, channel, remediation, warnings, publishLag, github, ...configuredGateways.length ? { gateways } : {} }, () => {
      const driftIcon = { current: "✅", stale: "⛔", ahead: "\uD83E\uDDEA", unknown: "❔" };
      const lagIcon = { "in-sync": "✅", "main-ahead": "⚠️", "npm-ahead": "ℹ️", unknown: "❔" };
      const lagCell = publishLag.main ? `${publishLag.main} — publishLag ${lagIcon[publishLag.status]} ${publishLag.status}` : `unreachable (${publishLag.error}) — publishLag ❔ unknown`;
      for (const line of renderTable(["Component", "Version"], [
        ["cli", `${cli} (${channel})`],
        ["plugin/skill", plugin ?? "not installed"],
        [`server (${apiUrl})`, buildIdentityCell(server)],
        ["npm latest", registry.latest ? `${registry.latest} — drift ${driftIcon[drift]} ${drift}` : `unreachable (${registry.error}) — drift ❔ unknown`],
        ["origin/main CLI", lagCell],
        ...githubCred ? [["github credential", githubCred.line]] : [],
        ...configuredGateways.map((g) => [`${g.name} gateway (${gateways[g.name].url})`, buildIdentityCell(gateways[g.name])])
      ]))
        console.log(line);
      for (const w of warnings)
        console.log(`⚠️  ${w}`);
      if (remediation.needed && remediation.command)
        console.log(`→ ${remediation.command}`);
    });
    if (opts.check)
      process.exit(driftExitCode(drift));
  }));
}

// src/commands/issues.ts
init_gh();
import { writeFileSync as writeFileSync2 } from "node:fs";
import { resolve as resolve4 } from "node:path";

// src/issue-similarity.ts
var STOPWORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "of",
  "to",
  "in",
  "on",
  "at",
  "by",
  "for",
  "from",
  "with",
  "as",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "it",
  "its",
  "this",
  "that",
  "these",
  "those",
  "there",
  "here",
  "when",
  "while",
  "via",
  "if",
  "then",
  "than",
  "so",
  "such",
  "into",
  "onto",
  "over",
  "under",
  "about",
  "after",
  "before",
  "during",
  "between",
  "across",
  "per",
  "each",
  "any",
  "all",
  "some",
  "more",
  "most",
  "less",
  "least",
  "only",
  "just",
  "also",
  "still",
  "yet",
  "does",
  "do",
  "did",
  "doing",
  "done",
  "has",
  "have",
  "had",
  "having",
  "can",
  "could",
  "should",
  "would",
  "may",
  "might",
  "must",
  "will",
  "shall",
  "we",
  "you",
  "i",
  "they",
  "he",
  "she",
  "them",
  "us",
  "me",
  "my",
  "your",
  "our",
  "their",
  "his",
  "her",
  "own",
  "same",
  "too",
  "very",
  "now"
]);
var NEGATIONS = new Set(["not", "no", "nor", "without", "never", "non"]);
var CONTRACTIONS = [
  [/\bcannot\b/g, "can not"],
  [/\bcan'?t\b/g, "can not"],
  [/\bwon'?t\b/g, "will not"],
  [/\bshan'?t\b/g, "shall not"],
  [/\b([a-z]+)n't\b/g, "$1 not"],
  [/\b(is|are|was|were|do|does|did|has|have|had|could|would|should|must|need|ai)nt\b/g, "$1 not"]
];
function expandContractions(s) {
  let out = s.replace(/[‘’ʼ´`]/g, "'");
  for (const [re, to] of CONTRACTIONS)
    out = out.replace(re, to);
  return out;
}
var CONVENTIONAL_PREFIX = /^(fix|feat|chore|ci|docs|refactor|test|perf|decide|triage|epic|cli|security)(?:\(([^)]*)\))?:\s*/;
var DUPLICATE_THRESHOLD = 0.7;
var DUPLICATE_SCAN_LIMIT = 1000;
var MIN_TOKENS_FOR_MATCH = 3;
var CITATION_SPAN = /(?<![\w/])#([0-9]+)\b(-[\p{L}\p{N}-]*)?/gu;
var STANDALONE_NUMBER = /(?<!\w)(\d+)\b/g;
function issueNumberKey(digits) {
  return digits.replace(/^0+(?=\d)/, "");
}
function citedOnlyNumbers(raw) {
  const cited = new Map;
  for (const m of raw.matchAll(CITATION_SPAN)) {
    const key = issueNumberKey(m[1]);
    cited.set(key, (cited.get(key) ?? 0) + 1);
  }
  if (cited.size === 0)
    return new Set;
  const seen = new Map;
  for (const m of raw.matchAll(STANDALONE_NUMBER)) {
    const key = issueNumberKey(m[1]);
    seen.set(key, (seen.get(key) ?? 0) + 1);
  }
  const out = new Set;
  for (const [n, count] of cited)
    if (seen.get(n) === count)
      out.add(n);
  return out;
}
function citationOriginRewrites(raw, citations) {
  const out = new Map;
  if (citations.size === 0)
    return out;
  for (const m of raw.matchAll(CITATION_SPAN)) {
    const key = issueNumberKey(m[1]);
    if (!citations.has(key))
      continue;
    const suffix = (m[2] ?? "").replace(/-+$/g, "");
    const from = (m[1] + suffix).replace(/^-+|-+$/g, "");
    const to = (key + suffix).replace(/^-+|-+$/g, "");
    if (from.length > 0)
      out.set(from, to);
  }
  return out;
}
function normalizeTitle(title) {
  const raw = (title ?? "").toLowerCase().trim();
  const citations = citedOnlyNumbers(raw);
  const rewrites = citationOriginRewrites(raw, citations);
  const citationTokens = new Set;
  let s = expandContractions(raw);
  let type = null;
  let area = null;
  const m = CONVENTIONAL_PREFIX.exec(s);
  if (m) {
    type = m[1];
    area = (m[2] ?? "").trim() || null;
    s = s.slice(m[0].length);
  }
  const tokens = (s.match(/[\p{L}\p{N}][\p{L}\p{N}-]*/gu) ?? []).map((t) => t.replace(/^-+|-+$/g, "")).map((t) => {
    const rewritten = rewrites.get(t);
    if (rewritten === undefined)
      return t;
    citationTokens.add(rewritten);
    return rewritten;
  }).filter((t) => t.length > 0 && !(t.length === 1 && /[a-z]/.test(t))).filter((t) => !STOPWORDS.has(t));
  return { type, area, tokens, citations, citationTokens };
}
function discriminators(tokens, exclude) {
  return new Set(tokens.filter((t) => (/\p{N}/u.test(t) || NEGATIONS.has(t)) && !(exclude !== undefined && exclude.has(t))));
}
function sameSet(a, b) {
  if (a.size !== b.size)
    return false;
  for (const x of a)
    if (!b.has(x))
      return false;
  return true;
}
function minus(s, drop) {
  if (drop === undefined || drop.size === 0)
    return s;
  const out = new Set;
  for (const t of s)
    if (!drop.has(t))
      out.add(t);
  return out;
}
function sameSetIgnoring(a, b, ignore) {
  return sameSet(minus(a, ignore), minus(b, ignore));
}
function dice(a, b) {
  if (a.size === 0 || b.size === 0)
    return 0;
  let shared = 0;
  for (const t of a)
    if (b.has(t))
      shared++;
  return 2 * shared / (a.size + b.size);
}
function citationExclude(self, mine, theirs) {
  if (!mine.citations.has(self) && !theirs.citations.has(self))
    return;
  const out = new Set([self]);
  for (const side of [mine, theirs]) {
    for (const t of side.citationTokens) {
      if (t === self || t.startsWith(`${self}-`))
        out.add(t);
    }
  }
  return out;
}
function contains(shorter, longer) {
  for (const t of shorter)
    if (!longer.has(t))
      return false;
  return true;
}
function findDuplicateCandidates(title, openIssues, opts = {}) {
  const threshold = opts.threshold ?? DUPLICATE_THRESHOLD;
  const limit = opts.limit ?? 5;
  const mine = normalizeTitle(title);
  const mineSet = new Set(mine.tokens);
  if (mineSet.size === 0)
    return [];
  const out = [];
  for (const issue of openIssues) {
    if (opts.excludeNumber !== undefined && issue.number === opts.excludeNumber)
      continue;
    const theirs = normalizeTitle(issue.title);
    const theirSet = new Set(theirs.tokens);
    if (theirSet.size === 0)
      continue;
    if (mine.area && theirs.area && mine.area !== theirs.area)
      continue;
    if (mine.type && theirs.type && mine.type !== theirs.type)
      continue;
    const self = String(issue.number);
    const selfExclude = citationExclude(self, mine, theirs);
    if (!sameSet(discriminators(mine.tokens, selfExclude), discriminators(theirs.tokens, selfExclude)))
      continue;
    const [shorter, longer] = mineSet.size <= theirSet.size ? [mineSet, theirSet] : [theirSet, mineSet];
    if (shorter.size < MIN_TOKENS_FOR_MATCH) {
      if (!sameSetIgnoring(shorter, longer, selfExclude))
        continue;
    } else if (!contains(shorter, longer))
      continue;
    const score = dice(minus(mineSet, selfExclude), minus(theirSet, selfExclude));
    if (score >= threshold) {
      out.push({ number: issue.number, title: issue.title, score: Math.round(score * 1000) / 1000 });
    }
  }
  out.sort((a, b) => b.score - a.score || a.number - b.number);
  return out.slice(0, limit);
}
var MATCH_BODY_MAX_CHARS = 1200;
var MATCH_SNIPPET_MAX_CHARS = 120;
function issueSnippet(body) {
  if (!body)
    return "";
  for (const raw of body.split(`
`)) {
    const line = raw.trim();
    if (!line)
      continue;
    if (line.startsWith(">") || line.startsWith("<!--") || line.startsWith("#") || line.startsWith("|"))
      continue;
    const clean = line.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/^[-*]\s+/, "").trim();
    if (!clean)
      continue;
    return clean.length > MATCH_SNIPPET_MAX_CHARS ? `${clean.slice(0, MATCH_SNIPPET_MAX_CHARS - 1)}…` : clean;
  }
  return "";
}
function tokenMatches(q, c) {
  if (q === c)
    return true;
  if (q.length >= 4 && c.length >= 4 && (c.startsWith(q) || q.startsWith(c)))
    return true;
  return false;
}
function tokenOverlapScore(queryTokens, candidateTokens) {
  if (queryTokens.length === 0 || candidateTokens.length === 0)
    return 0;
  const qSet = new Set(queryTokens);
  const cArr = [...new Set(candidateTokens)];
  let qHits = 0;
  for (const q of qSet) {
    if (cArr.some((c) => tokenMatches(q, c)))
      qHits++;
  }
  if (qHits === 0)
    return 0;
  let cHits = 0;
  for (const c of cArr) {
    if ([...qSet].some((q) => tokenMatches(q, c)))
      cHits++;
  }
  const recall = qHits / qSet.size;
  const precision = cHits / cArr.length;
  return 0.65 * recall + 0.35 * precision;
}
function matchOpenIssues(query, openIssues, opts = {}) {
  const limit = opts.limit ?? 10;
  const minScore = opts.minScore ?? 0.15;
  const rawQuery = (query ?? "").trim();
  if (!rawQuery || limit <= 0)
    return [];
  const citedNumbers = new Set;
  for (const m of rawQuery.matchAll(/(?<![\w/])#(\d+)\b/g)) {
    const n = parseInt(m[1], 10);
    if (Number.isSafeInteger(n) && n > 0)
      citedNumbers.add(n);
  }
  if (/^\d+$/.test(rawQuery)) {
    const n = parseInt(rawQuery, 10);
    if (Number.isSafeInteger(n) && n > 0)
      citedNumbers.add(n);
  }
  const qNorm = normalizeTitle(rawQuery);
  const qLower = rawQuery.toLowerCase();
  const out = [];
  for (const issue of openIssues) {
    let score = 0;
    if (citedNumbers.has(issue.number)) {
      score = 1;
    } else if (qNorm.tokens.length > 0) {
      const titleNorm = normalizeTitle(issue.title);
      const titleScore = tokenOverlapScore(qNorm.tokens, titleNorm.tokens);
      const bodySample = (issue.body ?? "").slice(0, MATCH_BODY_MAX_CHARS);
      const bodyTokens = bodySample ? normalizeTitle(bodySample).tokens : [];
      const bodyScore = bodyTokens.length > 0 ? tokenOverlapScore(qNorm.tokens, bodyTokens) : 0;
      score = titleScore > 0 ? Math.min(1, 0.75 * titleScore + 0.25 * Math.max(titleScore, bodyScore)) : 0.45 * bodyScore;
      if (qLower.length >= 4 && issue.title.toLowerCase().includes(qLower)) {
        score = Math.min(1, Math.max(score, 0.85));
      }
    }
    if (score >= minScore) {
      out.push({
        number: issue.number,
        title: issue.title,
        score: Math.round(score * 1000) / 1000,
        labels: (issue.labels ?? []).map((l) => l.name),
        assignees: (issue.assignees ?? []).map((a) => a.login),
        ...issue.url ? { url: issue.url } : {},
        snippet: issueSnippet(issue.body)
      });
    }
  }
  out.sort((a, b) => b.score - a.score || b.number - a.number);
  return out.slice(0, limit);
}

// src/xlsx.ts
function buildXlsx(sheetName, headers, rows) {
  const sheet = sheetXml([headers, ...rows]);
  const entries = [
    { name: "[Content_Types].xml", data: Buffer.from(CONTENT_TYPES_XML) },
    { name: "_rels/.rels", data: Buffer.from(ROOT_RELS_XML) },
    { name: "xl/workbook.xml", data: Buffer.from(workbookXml(sheetName)) },
    { name: "xl/_rels/workbook.xml.rels", data: Buffer.from(WORKBOOK_RELS_XML) },
    { name: "xl/worksheets/sheet1.xml", data: Buffer.from(sheet) }
  ];
  return zipStore(entries);
}
var CONTENT_TYPES_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` + `<Default Extension="xml" ContentType="application/xml"/>` + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` + `<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>` + `</Types>`;
var ROOT_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` + `</Relationships>`;
var WORKBOOK_RELS_XML = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>` + `</Relationships>`;
function workbookXml(sheetName) {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` + `<sheets><sheet name="${xmlEscape(sanitizeSheetName(sheetName))}" sheetId="1" r:id="rId1"/></sheets>` + `</workbook>`;
}
function sheetXml(rows) {
  const body = rows.map((row, r) => {
    const cells = row.map((v, c) => {
      if (v === null || v === undefined || v === "")
        return "";
      const ref = `${colRef(c)}${r + 1}`;
      if (typeof v === "number" && Number.isFinite(v)) {
        return `<c r="${ref}"><v>${v}</v></c>`;
      }
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(String(v))}</t></is></c>`;
    }).join("");
    return `<row r="${r + 1}">${cells}</row>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` + `<sheetData>${body}</sheetData>` + `</worksheet>`;
}
function colRef(index) {
  let n = index + 1;
  let ref = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    ref = String.fromCharCode(65 + rem) + ref;
    n = Math.floor((n - 1) / 26);
  }
  return ref;
}
var MAX_CELL_CHARS = 32767;
function xmlEscape(s) {
  let v = s;
  if (v.length > MAX_CELL_CHARS)
    v = v.slice(0, MAX_CELL_CHARS - 1) + "…";
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function sanitizeSheetName(name) {
  const cleaned = name.replace(/[[\]:*?/\\]/g, " ").trim() || "Sheet1";
  return cleaned.slice(0, 31);
}
var DOS_TIME = 0;
var DOS_DATE = 33;
function zipStore(entries) {
  const chunks = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const name = Buffer.from(e.name, "utf8");
    const crc = crc32(e.data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(67324752, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0, 6);
    local.writeUInt16LE(0, 8);
    local.writeUInt16LE(DOS_TIME, 10);
    local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(e.data.length, 18);
    local.writeUInt32LE(e.data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);
    chunks.push(local, name, e.data);
    const dir = Buffer.alloc(46);
    dir.writeUInt32LE(33639248, 0);
    dir.writeUInt16LE(20, 4);
    dir.writeUInt16LE(20, 6);
    dir.writeUInt16LE(0, 8);
    dir.writeUInt16LE(0, 10);
    dir.writeUInt16LE(DOS_TIME, 12);
    dir.writeUInt16LE(DOS_DATE, 14);
    dir.writeUInt32LE(crc, 16);
    dir.writeUInt32LE(e.data.length, 20);
    dir.writeUInt32LE(e.data.length, 24);
    dir.writeUInt16LE(name.length, 28);
    dir.writeUInt32LE(0, 38);
    dir.writeUInt32LE(offset, 42);
    central.push(Buffer.concat([dir, name]));
    offset += 30 + name.length + e.data.length;
  }
  const centralBuf = Buffer.concat(central);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(101010256, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  return Buffer.concat([...chunks, centralBuf, eocd]);
}
var CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0;i < 256; i++) {
    let c = i;
    for (let k = 0;k < 8; k++)
      c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    table[i] = c >>> 0;
  }
  return table;
})();
function crc32(buf) {
  let c = 4294967295;
  for (let i = 0;i < buf.length; i++)
    c = CRC_TABLE[(c ^ buf[i]) & 255] ^ c >>> 8;
  return (c ^ 4294967295) >>> 0;
}

// src/commands/issues.ts
init_helpers();
var collect = (v, prev) => prev.concat([v]);
function issuesListEnvelope(project, issues, limit) {
  const returned = issues.length;
  return { project, issues, returned, truncated: returned >= limit, total: null };
}
function registerIssuesCommand(program2) {
  const issues = program2.command("issues").description("Issue listing");
  issues.command("list").description("List open issues for the current repo, with ShipFlow triage overlay").option("--state <state>", "Issue state", "open").option("--limit <n>", "Max results", String(DUPLICATE_SCAN_LIMIT)).option("--assignee <login>", "Only issues assigned to this user (@me = current gh login)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { project } = await loadCtx(program2);
    const assignee = opts.assignee === "@me" ? resolveMeLogin("issues list --assignee @me") : opts.assignee;
    const limit = parseInt(opts.limit, 10);
    const list = ghIssueList(project.repoFullName, opts.state, limit, assignee);
    emit(opts, issuesListEnvelope(project, list, limit), () => {
      if (!list.length) {
        console.log("No issues.");
        return;
      }
      if (list.length >= limit) {
        console.warn(`⚠️  issues list window is FULL (${list.length} issues) — anything older than the newest ${limit} was NOT fetched; raise --limit.`);
      }
      const rows = list.map((i) => [`#${i.number}`, i.title, i.labels.map((l) => l.name).join(", ")]);
      for (const l of renderTable(["#", "Title", "Labels"], rows))
        console.log(l);
    }, { pretty: true });
  }));
  issues.command("export").description("Export issue details to an Excel (.xlsx) file, with the filters GitHub issues support").option("--state <state>", "Issue state: open | closed | all", "open").option("--label <label>", "Filter by label (repeatable)", collect, []).option("--assignee <login>", "Filter by assignee").option("--author <login>", "Filter by author").option("--mention <login>", "Filter by mentioned user").option("--milestone <name>", "Filter by milestone name or number").option("--search <query>", 'GitHub search syntax (e.g. "error in:title sort:created-asc")').option("--limit <n>", "Max issues to export", String(DUPLICATE_SCAN_LIMIT)).option("--out <file>", "Output path (default: shipflow-issues-<repo>-<date>.xlsx)").action(runAction(async (opts) => {
    if (!["open", "closed", "all"].includes(opts.state)) {
      console.error(`Invalid --state ${JSON.stringify(opts.state)}: use open, closed, or all.`);
      process.exit(1);
    }
    const ctx = await loadCtx(program2);
    const repo = ctx.project.repoFullName;
    const list = ghIssueListFiltered(repo, {
      state: opts.state,
      labels: opts.label,
      assignee: opts.assignee,
      author: opts.author,
      mention: opts.mention,
      milestone: opts.milestone,
      search: opts.search,
      limit: parseInt(opts.limit, 10)
    });
    const out = resolve4(opts.out ?? `shipflow-issues-${repo.replace("/", "-")}-${new Date().toISOString().slice(0, 10)}.xlsx`);
    writeFileSync2(out, buildXlsx("Issues", EXPORT_HEADERS, list.map(issueRow)));
    console.log(`Exported ${list.length} issue${list.length === 1 ? "" : "s"} from ${repo} to ${out}`);
  }));
}
var EXPORT_HEADERS = [
  "Number",
  "Title",
  "State",
  "Labels",
  "Assignees",
  "Author",
  "Milestone",
  "Created At",
  "Updated At",
  "Closed At",
  "URL",
  "Body"
];
function issueRow(i) {
  return [
    i.number,
    i.title,
    i.state,
    i.labels.map((l) => l.name).join(", "),
    i.assignees.map((a) => a.login).join(", "),
    i.author?.login ?? "",
    i.milestone?.title ?? "",
    i.createdAt,
    i.updatedAt,
    i.closedAt ?? "",
    i.url,
    i.body
  ];
}

// src/issue-close.ts
init_gh();
init_config();
init_shipflow_contract_data();
import { readFileSync as readFileSync3 } from "node:fs";

// src/issue-close-decision.ts
init_shipflow_contract_data();
init_pr_state();
import { createHash as createHash2 } from "node:crypto";

class CloseRefusal extends Error {
  gate;
  nextAction;
  constructor(message, gate, nextAction = "review") {
    super(message);
    this.gate = gate;
    this.nextAction = nextAction;
  }
}
var closeHash = (value) => createHash2("sha256").update(value, "utf8").digest("hex");
var issueSnapshot = (title, body) => closeHash(JSON.stringify({ title, body }));
var decisionDigest = (decision) => closeHash(JSON.stringify(decision));
var citationUrl = (citation) => `https://github.com/${citation.repo}/${citation.kind === "pr" ? "pull" : "issues"}/${citation.number}`;
var desiredCloseReason = (d) => d.disposition === "shipped" ? "completed" : "not_planned";
function object(value, keys, name) {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new CloseRefusal(`${name} must be an object`, "decision");
  const record = value;
  if (Object.keys(record).some((k) => !keys.includes(k)) || keys.some((k) => !(k in record)))
    throw new CloseRefusal(`${name} has missing or unsupported fields`, "decision");
  return record;
}
function text(value, name) {
  if (typeof value !== "string" || !value.trim())
    throw new CloseRefusal(`${name} must be nonempty text`, "decision");
  return value;
}
function validRepo(value) {
  return typeof value === "string" && /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(value) && !value.split("/").some((p) => p === "." || p === "..");
}
function sameCloseRepo(left, right) {
  return validRepo(left) && validRepo(right) && left.toLowerCase() === right.toLowerCase();
}
function matchesCloseUrl(value, repo, resource, number, commentId) {
  if (typeof value !== "string" || !validRepo(repo) || !validNumber(number) || commentId !== undefined && !validNumber(commentId))
    return false;
  const parts = /^https:\/\/github\.com\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)(\/.*)$/.exec(value);
  return parts !== null && parts[0] === value && sameCloseRepo(parts[1], repo) && parts[2] === `/${resource}/${number}${commentId === undefined ? "" : `#issuecomment-${commentId}`}`;
}
function validNumber(value) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
function validInstant(value) {
  return typeof value === "string" && /^\d{4}-\d\d-\d\dT.*Z$/.test(value) && Number.isFinite(Date.parse(value));
}
function parseCloseDecision(value) {
  const d = object(value, ["version", "target", "disposition", "citation", "finding", "slice"], "decision");
  if (d.version !== 1)
    throw new CloseRefusal("Unsupported close decision version", "decision");
  const target = object(d.target, ["repo", "number", "snapshotSha256", "updatedAt"], "target");
  if (!validRepo(target.repo) || !validNumber(target.number) || typeof target.snapshotSha256 !== "string" || !/^[a-f0-9]{64}$/.test(target.snapshotSha256) || !validInstant(target.updatedAt))
    throw new CloseRefusal("Invalid target identity or snapshot", "decision");
  if (typeof d.disposition !== "string" || !["shipped", "duplicate", "superseded"].includes(d.disposition))
    throw new CloseRefusal("Invalid close disposition", "decision");
  const citation = object(d.citation, ["kind", "repo", "number"], "citation");
  if (!validRepo(citation.repo) || !validNumber(citation.number) || (typeof citation.kind !== "string" || !["pr", "issue"].includes(citation.kind)))
    throw new CloseRefusal("A typed PR or issue citation is required", "citation");
  if (d.disposition === "shipped" !== (citation.kind === "pr"))
    throw new CloseRefusal("Disposition and citation kind do not match", "citation");
  if (citation.repo.toLowerCase() === target.repo.toLowerCase() && citation.number === target.number)
    throw new CloseRefusal("An issue cannot cite itself as closure evidence", "citation");
  const slice = object(d.slice, ["remaining", "assessment", "coverage"], "slice");
  if (!Array.isArray(slice.remaining) || slice.remaining.length !== 0)
    throw new CloseRefusal("Any remaining slice must proceed to implementation, not close", "slice", "proceed");
  if (!Array.isArray(slice.coverage) || slice.coverage.length === 0)
    throw new CloseRefusal("Complete scope coverage is required for the zero-slice attestation", "slice");
  const coverage = slice.coverage.map((row) => {
    const item = object(row, ["requirement", "evidence"], "scope coverage");
    return { requirement: text(item.requirement, "requirement"), evidence: text(item.evidence, "scope evidence") };
  });
  return { version: 1, target: { repo: target.repo, number: target.number, snapshotSha256: target.snapshotSha256, updatedAt: target.updatedAt }, disposition: d.disposition, citation: { kind: citation.kind, repo: citation.repo, number: citation.number }, finding: text(d.finding, "finding"), slice: { remaining: [], assessment: text(slice.assessment, "scope assessment"), coverage } };
}
function trustedCloseAuthor(c, slug) {
  return TRUSTED_AUTHOR_ASSOCIATIONS.has(c.authorAssociation.trim().toUpperCase()) || c.authorIsBot === true && normalizeBotLogin(c.authorLogin) !== "" && normalizeBotLogin(c.authorLogin) === normalizeBotLogin(slug);
}
var plain = (s) => s.replace(/[\r\n]+/g, " ").replace(/[&<>`*_[\]\\]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c] ?? `\\${c}`);
function renderCloseAudit(record) {
  const d = record.decision;
  const reason = desiredCloseReason(d) === "completed" ? "completed" : "not planned";
  const stages = Object.entries(record.completed).map(([key, done]) => `${key}: ${done ? "verified" : "owed"}`).join(" · ");
  return [
    `Closing #${d.target.number} as ${d.disposition}: ${plain(d.finding)}`,
    `Evidence verified: ${record.citation.url}${record.citation.mergedAt ? ` — merged at ${record.citation.mergedAt}` : " — issue exists"}.`,
    `Reviewer attestation: no remaining slice. ${plain(d.slice.assessment)}`,
    ...d.slice.coverage.map((c) => `- ${plain(c.requirement)} — ${plain(c.evidence)}`),
    `Target snapshot: ${d.target.snapshotSha256}. Reviewed updatedAt: ${d.target.updatedAt}.`,
    `Executor: @${record.executor}. Agent: ${plain(record.agent)}. Reason: ${reason}.`,
    `Stages: ${stages}.`,
    "Reopen the issue to undo closure. This audit remains; the loop will not automatically reclose an open issue carrying it.",
    `${SHIPFLOW_CONTRACT.markers.loopCloseRecord} data=${Buffer.from(JSON.stringify(record), "utf8").toString("base64url")} -->`,
    SHIPFLOW_CONTRACT.markers.loop,
    `${SHIPFLOW_CONTRACT.markers.loopClose} v=1 decision=${decisionDigest(d)} -->`
  ].join(`

`);
}
function parseCloseAudit(comment, slug) {
  if (!trustedCloseAuthor(comment, slug))
    return null;
  const body = comment.body.replace(/\n+$/, "");
  const last = body.split(`
`).at(-1) ?? "";
  const prefix = SHIPFLOW_CONTRACT.markers.loopClose;
  const match = last.match(new RegExp(`^${prefix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} v=1 decision=([a-f0-9]{64}) -->$`));
  if (!match)
    return null;
  const recordPrefix = `${SHIPFLOW_CONTRACT.markers.loopCloseRecord} data=`;
  const lines = body.split(`
`).filter((l) => l.startsWith(recordPrefix) && l.endsWith(" -->"));
  if (lines.length !== 1)
    return null;
  try {
    const encoded = lines[0].slice(recordPrefix.length, -4);
    if (!/^[A-Za-z0-9_-]+$/.test(encoded))
      return null;
    const bytes = Buffer.from(encoded, "base64url");
    if (bytes.toString("base64url") !== encoded)
      return null;
    const raw = object(JSON.parse(bytes.toString("utf8")), ["version", "decision", "citation", "executor", "agent", "createdAt", "completed"], "audit record");
    const decision = parseCloseDecision(raw.decision);
    const completed = object(raw.completed, ["closed", "labels", "claim"], "audit stages");
    if (raw.version !== 1 || !validInstant(raw.createdAt) || typeof raw.executor !== "string" || raw.executor.toLowerCase() !== comment.authorLogin.toLowerCase() || !raw.executor || typeof raw.agent !== "string" || !raw.agent.trim() || Object.values(completed).some((v) => typeof v !== "boolean") || completed.labels && !completed.closed || completed.claim && !completed.labels)
      return null;
    const citation = object(raw.citation, ["kind", "repo", "number", "url", "mergedAt"], "verified citation");
    if (citation.kind !== decision.citation.kind || !sameCloseRepo(citation.repo, decision.citation.repo) || citation.number !== decision.citation.number || !matchesCloseUrl(citation.url, decision.citation.repo, decision.citation.kind === "pr" ? "pull" : "issues", decision.citation.number) || (citation.kind === "pr" ? !validInstant(citation.mergedAt) : citation.mergedAt !== null))
      return null;
    const record = { version: 1, decision, citation, executor: raw.executor, agent: raw.agent, createdAt: raw.createdAt, completed };
    return decisionDigest(decision) === match[1] && renderCloseAudit(record) === body ? record : null;
  } catch {
    return null;
  }
}

// src/gh-issue-close.ts
init_sh();
init_provenance();
init_shipflow_contract_data();
function hasCloseLabel(labels, name) {
  return labels.some((label) => label.toLowerCase() === name.toLowerCase());
}
function api(path, method = "GET", body, paginate = false) {
  const raw = _exec(`gh api ${shellQuote(path)} --method ${method}${paginate ? " --paginate --slurp" : ""}${body === undefined ? "" : " --input -"}`, body === undefined ? {} : { input: JSON.stringify(body) }).toString();
  return raw.trim() ? JSON.parse(raw) : null;
}
function record(v) {
  if (!v || typeof v !== "object" || Array.isArray(v))
    throw new Error("GitHub returned a malformed close response");
  return v;
}
function issueIdentity(v, repo, n) {
  const row = record(v);
  if (row.number !== n || !matchesCloseUrl(row.html_url, repo, "issues", n) || "pull_request" in row)
    throw new Error("GitHub issue identity or kind did not match");
  return row;
}
function readCloseIssue(repo, n) {
  const row = issueIdentity(api(`repos/${repo}/issues/${n}`), repo, n);
  if (typeof row.title !== "string" || !row.title.trim() || !(typeof row.body === "string" || row.body === null) || !validInstant(row.updated_at) || (typeof row.state !== "string" || !["open", "closed"].includes(row.state)) || !(row.state_reason === null || typeof row.state_reason === "string") || !Array.isArray(row.labels))
    throw new Error("GitHub returned incomplete issue state");
  const labels = row.labels.map((v) => {
    const l = record(v);
    if (typeof l.name !== "string" || !l.name)
      throw new Error("GitHub returned malformed labels");
    return l.name;
  });
  return { number: n, title: row.title, body: row.body ?? "", updatedAt: row.updated_at, state: row.state, stateReason: row.state_reason, labels };
}
function readCloseCitation(c) {
  const row = c.kind === "issue" ? issueIdentity(api(`repos/${c.repo}/issues/${c.number}`), c.repo, c.number) : record(api(`repos/${c.repo}/pulls/${c.number}`));
  if (row.number !== c.number || !matchesCloseUrl(row.html_url, c.repo, c.kind === "pr" ? "pull" : "issues", c.number) || (typeof row.state !== "string" || !["open", "closed"].includes(row.state)))
    throw new Error("GitHub citation identity or state did not match");
  if (c.kind === "pr" && (row.state !== "closed" || !validInstant(row.merged_at)))
    throw new CloseRefusal("Closure citation must be an actually merged PR", "citation");
  return { ...c, url: citationUrl(c), mergedAt: c.kind === "pr" ? row.merged_at : null };
}
function comment(v, repo, n) {
  const row = record(v);
  const user = record(row.user);
  if (!validNumber(row.id) || !matchesCloseUrl(row.html_url, repo, "issues", n, row.id) || typeof row.body !== "string" || typeof user.login !== "string" || !user.login || (typeof user.type !== "string" || !["User", "Bot", "Organization", "Mannequin"].includes(user.type)) || typeof row.author_association !== "string" || !validInstant(row.created_at))
    throw new Error("GitHub returned an incomplete audit comment");
  return { id: row.id, url: row.html_url, body: row.body, authorLogin: user.login, authorIsBot: user.type === "Bot", authorAssociation: row.author_association, createdAt: row.created_at };
}
function readCloseComments(repo, n) {
  const pages = api(`repos/${repo}/issues/${n}/comments?per_page=100`, "GET", undefined, true);
  if (!Array.isArray(pages) || !pages.length || pages.some((p) => !Array.isArray(p)))
    throw new Error("GitHub audit comment pages are unavailable");
  const rows = pages.flat().map((v) => comment(v, repo, n));
  if (new Set(rows.map((c) => c.id)).size !== rows.length)
    throw new Error("GitHub audit pagination repeated comments");
  return rows;
}
function publishCloseAudit(repo, n, body, id) {
  const path = id ? `repos/${repo}/issues/comments/${id}` : `repos/${repo}/issues/${n}/comments`;
  const sent = comment(api(path, id ? "PATCH" : "POST", { body: stampProvenance(body) }), repo, n);
  if (id && id !== sent.id)
    throw new Error("GitHub edited a different audit comment");
  return comment(api(`repos/${repo}/issues/comments/${sent.id}`), repo, n);
}
function closeIssueState(repo, n, reason) {
  api(`repos/${repo}/issues/${n}`, "PATCH", { state: "closed", state_reason: reason });
}
function applyCloseLabels(repo, n, current) {
  const name = SHIPFLOW_CONTRACT.labels.names.loopClosed;
  const pages = api(`repos/${repo}/labels?per_page=100`, "GET", undefined, true);
  if (!Array.isArray(pages) || !pages.length || pages.some((p) => !Array.isArray(p)))
    throw new Error("GitHub label collection is unavailable");
  const names = pages.flat().map((v) => {
    const r = record(v);
    if (typeof r.name !== "string")
      throw new Error("Malformed repository label");
    return r.name;
  });
  if (!hasCloseLabel(names, name))
    api(`repos/${repo}/labels`, "POST", { name, color: SHIPFLOW_CONTRACT.labels.colors[name], description: "Closed by the guarded loop intake path" });
  if (!hasCloseLabel(current, name))
    api(`repos/${repo}/issues/${n}/labels`, "POST", { labels: [name] });
  const inProgress = current.find((label) => label.toLowerCase() === SHIPFLOW_CONTRACT.labels.names.inProgress.toLowerCase());
  if (inProgress)
    api(`repos/${repo}/issues/${n}/labels/${encodeURIComponent(inProgress)}`, "DELETE");
}

// src/issue-close.ts
async function closeFromDecision(ctx, repo, number, decisionFile, agent) {
  const result = { number, repo, verdict: "close", status: "refused", closed: null, stateReason: null, gates: {}, citation: null, auditCommentUrl: null, writes: [], nextAction: "review", exitCode: 1 };
  let observed;
  const observe = () => {
    observed = readCloseIssue(repo, number);
    result.closed = observed.state === "closed";
    result.stateReason = observed.stateReason;
    return observed;
  };
  try {
    if (!validRepo(repo) || !validNumber(number) || !agent.trim())
      throw new CloseRefusal("Invalid close target or agent", "decision");
    let raw;
    try {
      raw = JSON.parse(readFileSync3(decisionFile, "utf8"));
    } catch {
      throw new CloseRefusal("Close decision file must contain readable versioned JSON", "decision");
    }
    const d = parseCloseDecision(raw);
    if (!sameCloseRepo(d.target.repo, repo) || d.target.number !== number)
      throw new CloseRefusal("Decision target does not match this command", "decision");
    result.citation = d.citation;
    result.gates.slice = "attested";
    const executor = ghCurrentLogin();
    const actor = await ctx.client.currentClaimActor(ctx.creds.org);
    if (!executor || executor.toLowerCase() !== actor.toLowerCase())
      throw new CloseRefusal("GitHub and ShipFlow authenticated actors must match", "claim");
    const slug = resolveIntentGateAuditAuthorSlug().slug;
    const checkState = (target2, fresh2) => {
      if (!hasCloseLabel(target2.labels, SHIPFLOW_CONTRACT.labels.names.viaShipflow))
        throw new CloseRefusal("Target lacks via-shipflow provenance; use the human escalation path", "provenance", "escalate");
      result.gates.provenance = "verified";
      if (hasCloseLabel(target2.labels, SHIPFLOW_CONTRACT.labels.names.needsHuman) || target2.labels.some((l) => l.toLowerCase().startsWith("needs-reporter-")) || hasCloseLabel(target2.labels, SHIPFLOW_CONTRACT.labels.names.waitingOn))
        throw new CloseRefusal("Resolve the existing human/reporter/dependency gate through its normal verified flow first", "human", "escalate");
      result.gates.human = "clear";
      if (issueSnapshot(target2.title, target2.body) !== d.target.snapshotSha256 || fresh2 && target2.updatedAt !== d.target.updatedAt)
        throw new CloseRefusal("Issue snapshot changed; repeat the complete intake assessment and citation review", "freshness");
      result.gates.freshness = fresh2 ? "verified" : "unchanged-content-resume";
    };
    const claim = async (allowAbsent) => {
      const rows = await ctx.client.closeClaims(ctx.creds.org, ctx.project.projectId);
      const now = Date.now();
      for (const c of rows) {
        if (!c || typeof c.repo !== "string" || !validNumber(c.issueNumber) || typeof c.actor !== "string" || !c.actor || !validInstant(c.claimedAt) || !validInstant(c.expiresAt) || c.agent !== undefined && typeof c.agent !== "string")
          throw new Error("Claim collection contains malformed ownership evidence");
      }
      const active = rows.filter((c) => c.repo.toLowerCase() === repo.toLowerCase() && c.issueNumber === number && Date.parse(c.expiresAt) > now);
      if (active.length > 1 || active.some((c) => c.actor.toLowerCase() !== actor.toLowerCase() || c.agent !== agent))
        throw new CloseRefusal("Another actor or agent owns this issue claim; do not release it", "claim");
      if (!active.length && !allowAbsent)
        throw new CloseRefusal("A current own claim is required before closure effects", "claim");
      result.gates.claim = active.length ? "own" : "released";
      return active.length === 1;
    };
    const target = observe();
    checkState(target, target.state === "open");
    const verifiedCitation = readCloseCitation(d.citation);
    result.citation = verifiedCitation;
    result.gates.citation = "verified";
    const comments = readCloseComments(repo, number);
    const audits = comments.flatMap((c) => {
      const record3 = parseCloseAudit(c, slug);
      const marked = [SHIPFLOW_CONTRACT.markers.loopClose, SHIPFLOW_CONTRACT.markers.loopCloseRecord].some((marker) => c.body.includes(`${marker} `));
      if (!record3 && trustedCloseAuthor(c, slug) && marked)
        throw new CloseRefusal("Ambiguous prior closure audit; reconcile manually", "audit");
      return record3 && sameCloseRepo(record3.decision.target.repo, repo) && record3.decision.target.number === number ? [{ comment: c, record: record3 }] : [];
    });
    if (target.state === "open" && audits.length)
      throw new CloseRefusal("Prior closure audit on an open issue: honor reopen or reconcile the incomplete attempt manually", "audit");
    let auditId;
    let record2;
    const resume = target.state === "closed";
    if (resume) {
      if (audits.length !== 1)
        throw new CloseRefusal("Closed target needs one matching trustworthy audit ledger", "audit");
      const a = audits[0];
      if (decisionDigest(a.record.decision) !== decisionDigest(d) || !a.record.completed.closed || a.record.executor.toLowerCase() !== executor.toLowerCase() || a.record.agent !== agent || (a.record.citation.kind !== verifiedCitation.kind || !sameCloseRepo(a.record.citation.repo, verifiedCitation.repo) || a.record.citation.number !== verifiedCitation.number || a.record.citation.mergedAt !== verifiedCitation.mergedAt) || target.stateReason !== desiredCloseReason(d))
        throw new CloseRefusal("Closed target has an inconsistent decision, executor, evidence or verified-close ledger", "audit");
      record2 = a.record;
      auditId = a.comment.id;
      result.auditCommentUrl = a.comment.url;
    } else
      record2 = { version: 1, decision: d, citation: result.citation, executor, agent, createdAt: new Date().toISOString(), completed: { closed: false, labels: false, claim: false } };
    await claim(resume);
    const labelsDone = (t) => hasCloseLabel(t.labels, SHIPFLOW_CONTRACT.labels.names.loopClosed) && !hasCloseLabel(t.labels, SHIPFLOW_CONTRACT.labels.names.inProgress);
    if (record2.completed.labels && !labelsDone(target))
      throw new CloseRefusal("Recorded completed labels no longer match; reconcile manually", "audit", "reconcile");
    if (record2.completed.claim && await claim(true))
      throw new CloseRefusal("A new claim exists after the recorded release; reconcile manually", "claim");
    const fresh = observe();
    checkState(fresh, !resume);
    if (fresh.state !== target.state || fresh.stateReason !== target.stateReason)
      throw new CloseRefusal("Issue state changed during preflight", "freshness");
    if (record2.completed.labels && !labelsDone(fresh))
      throw new CloseRefusal("Recorded completed labels no longer match; reconcile manually", "audit", "reconcile");
    if (resume && record2.completed.claim) {
      result.status = "already-closed";
      result.exitCode = 0;
      result.nextAction = null;
      return result;
    }
    const effect = async (stage, fn) => {
      const receipt = { stage, outcome: "attempted" };
      result.writes.push(receipt);
      await fn();
      receipt.outcome = "verified";
    };
    const saveAudit = async () => effect(auditId ? "audit-update" : "audit-create", () => {
      const body = renderCloseAudit(record2);
      const c = publishCloseAudit(repo, number, body, auditId);
      const verified = parseCloseAudit(c, slug);
      if (c.authorLogin.toLowerCase() !== executor.toLowerCase() || c.body !== body || !verified)
        throw new Error("Closure audit publication could not be verified");
      auditId = c.id;
      result.auditCommentUrl = c.url;
    });
    if (!resume) {
      await saveAudit();
      const afterAudit = observe();
      checkState(afterAudit, false);
      if (afterAudit.state !== "open")
        throw new Error("Issue changed state after audit publication");
      await claim(false);
      await effect("close", () => {
        closeIssueState(repo, number, desiredCloseReason(d));
        const t = observe();
        if (t.state !== "closed" || t.stateReason !== desiredCloseReason(d))
          throw new Error("Closed state and reason were not verified");
      });
      record2.completed.closed = true;
      await saveAudit();
    }
    if (!record2.completed.labels) {
      const beforeLabels = observe();
      checkState(beforeLabels, false);
      if (beforeLabels.state !== "closed" || beforeLabels.stateReason !== desiredCloseReason(d))
        throw new Error("Issue reopened or changed reason before metadata completion");
      await claim(resume);
      await effect("labels", () => {
        applyCloseLabels(repo, number, beforeLabels.labels);
        const t = observe();
        checkState(t, false);
        if (t.state !== "closed" || !labelsDone(t))
          throw new Error("Closure labels or state were not verified");
      });
      record2.completed.labels = true;
      await saveAudit();
    }
    if (!record2.completed.claim) {
      const beforeRelease = observe();
      checkState(beforeRelease, false);
      if (beforeRelease.state !== "closed" || beforeRelease.stateReason !== desiredCloseReason(d) || !labelsDone(beforeRelease))
        throw new Error("Closure state changed before claim release");
      if (await claim(true))
        await effect("claim-release", async () => {
          await ctx.client.signal(ctx.creds.org, ctx.project.projectId, "issues", number, "release-claim", { repo, reason: `Closed as ${d.disposition}; audit ${result.auditCommentUrl}` });
          if (await claim(true))
            throw new Error("Claim release was not verified");
        });
      record2.completed.claim = true;
      await saveAudit();
    }
    result.status = resume ? "already-closed" : "closed";
    result.exitCode = 0;
    result.nextAction = null;
  } catch (e) {
    const partial = result.writes.length > 0;
    result.status = partial ? "partial" : "refused";
    result.exitCode = partial || !(e instanceof CloseRefusal) ? 10 : 1;
    result.message = e instanceof Error ? e.message : String(e);
    if (e instanceof CloseRefusal)
      result.gates[e.gate] = "refused";
    result.nextAction = partial ? "reconcile" : e instanceof CloseRefusal ? e.nextAction : "retry-read";
    if (partial) {
      try {
        observe();
      } catch {
        result.closed = null;
        result.stateReason = null;
      }
    }
  }
  return result;
}

// src/commands/issue.ts
init_client();
init_project();
init_gh();
init_gh();
import { hostname as hostname2 } from "node:os";
import { readFileSync as readFileSync4, statSync } from "node:fs";
import { basename as basename3 } from "node:path";

// src/pr-match.ts
init_pr_state();
var MATCH_BODY_MAX_CHARS2 = 1200;
function extractCitedNumbers(query) {
  const cited = new Set;
  for (const m of query.matchAll(/(?<![\w/])#(\d+)\b/g)) {
    const n = parseInt(m[1], 10);
    if (Number.isSafeInteger(n) && n > 0)
      cited.add(n);
  }
  if (/^\d+$/.test(query)) {
    const n = parseInt(query, 10);
    if (Number.isSafeInteger(n) && n > 0)
      cited.add(n);
  }
  return cited;
}
function matchOpenPRs(query, openPRs, opts = {}) {
  const limit = opts.limit ?? 10;
  const minScore = opts.minScore ?? 0.15;
  if (limit <= 0)
    return [];
  const rawQuery = (query ?? "").trim();
  const branch = opts.branch && !isDefaultOrDetachedBranch(opts.branch) ? opts.branch.trim() : "";
  const issueSet = new Set((opts.issueNumbers ?? []).filter((n) => Number.isSafeInteger(n) && n > 0));
  const citedNumbers = rawQuery ? extractCitedNumbers(rawQuery) : new Set;
  if (!rawQuery && !branch && issueSet.size === 0)
    return [];
  const qNorm = rawQuery ? normalizeTitle(rawQuery) : { tokens: [] };
  const qLower = rawQuery.toLowerCase();
  const out = [];
  for (const pr of openPRs) {
    if (opts.excludePrNumber !== undefined && pr.number === opts.excludePrNumber)
      continue;
    const linked = linkedIssueNumbers(pr);
    let score = 0;
    let matchReason = "text";
    if (branch && pr.headRefName === branch) {
      score = 1;
      matchReason = "branch";
    } else if (citedNumbers.has(pr.number)) {
      score = 1;
      matchReason = "number";
    } else if (linked.some((n) => issueSet.has(n) || citedNumbers.has(n))) {
      score = 0.95;
      matchReason = "issue";
    } else if (qNorm.tokens.length > 0) {
      const titleNorm = normalizeTitle(pr.title);
      const titleScore = tokenOverlapScore(qNorm.tokens, titleNorm.tokens);
      const branchText = pr.headRefName.replace(/[/_-]+/g, " ");
      const branchTokens = branchText ? normalizeTitle(branchText).tokens : [];
      const branchScore = branchTokens.length > 0 ? tokenOverlapScore(qNorm.tokens, branchTokens) : 0;
      const bodySample = (pr.body ?? "").slice(0, MATCH_BODY_MAX_CHARS2);
      const bodyTokens = bodySample ? normalizeTitle(bodySample).tokens : [];
      const bodyScore = bodyTokens.length > 0 ? tokenOverlapScore(qNorm.tokens, bodyTokens) : 0;
      const bestHeadline = Math.max(titleScore, branchScore * 0.9);
      score = bestHeadline > 0 ? Math.min(1, 0.75 * bestHeadline + 0.25 * Math.max(bestHeadline, bodyScore)) : 0.45 * bodyScore;
      if (qLower.length >= 4 && pr.title.toLowerCase().includes(qLower)) {
        score = Math.min(1, Math.max(score, 0.85));
      }
      matchReason = "text";
    }
    if (score >= minScore) {
      out.push({
        number: pr.number,
        title: pr.title,
        branch: pr.headRefName,
        base: pr.baseRefName ?? "",
        author: pr.author?.login ?? null,
        isDraft: Boolean(pr.isDraft),
        ...pr.url ? { url: pr.url } : {},
        score: Math.round(score * 1000) / 1000,
        matchReason,
        linkedIssues: linked,
        snippet: issueSnippet(pr.body)
      });
    }
  }
  out.sort((a, b) => b.score - a.score || b.number - a.number);
  return out.slice(0, limit);
}
function pickAutoRelateIssue(query, openIssues, opts = {}) {
  const minScore = opts.minScore ?? 0.55;
  const minLead = opts.minLead ?? 0.15;
  const candidates = matchOpenIssues(query, openIssues, {
    limit: opts.limit ?? 5,
    minScore: 0.15
  });
  if (candidates.length === 0) {
    return { matched: null, reason: "no-match", candidates };
  }
  const citedNumbers = extractCitedNumbers((query ?? "").trim());
  const top = candidates[0];
  const second = candidates[1];
  if (citedNumbers.size > 0) {
    if (!citedNumbers.has(top.number)) {
      return { matched: null, reason: "no-match", candidates };
    }
    if (second && citedNumbers.has(second.number)) {
      return { matched: null, reason: "ambiguous", candidates };
    }
    if (opts.claimedByOther?.has(top.number)) {
      return { matched: null, reason: "claimed-by-other", candidates };
    }
    return { matched: top, reason: "explicit-citation", candidates };
  }
  if (top.score < minScore) {
    return { matched: null, reason: "no-match", candidates };
  }
  if (second && top.score - second.score < minLead) {
    return { matched: null, reason: "ambiguous", candidates };
  }
  if (opts.claimedByOther?.has(top.number)) {
    return { matched: null, reason: "claimed-by-other", candidates };
  }
  return { matched: top, reason: "unique-high-confidence", candidates };
}
function buildPrAutoRelateQuery(title, body) {
  const parts = [];
  const t = (title ?? "").trim();
  if (t)
    parts.push(t);
  const outcomeMatch = (body ?? "").match(/(?:^|\n)\s*\*\*Outcome:\*\*\s*([^\n]+)/i);
  if (outcomeMatch?.[1]?.trim()) {
    parts.push(outcomeMatch[1].trim());
  }
  return parts.join(" ").trim();
}
function hasShipFlowFooterLink(existingBody, issueNumber, linkMode) {
  const keyword = linkMode === "part-of" ? "Part of" : "Closes";
  const escaped = SHIPFLOW_FOOTER_PREFIX.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`^\\s*${escaped}.*\\b${keyword}\\s+#${issueNumber}\\b`, "m");
  return re.test(existingBody ?? "");
}
function upsertShipFlowFooter(existingBody, footer) {
  const trimmed = (existingBody ?? "").trimEnd();
  if (!trimmed)
    return footer;
  const lines = trimmed.split(`
`);
  const idx = lines.findIndex((l) => l.trim().startsWith(SHIPFLOW_FOOTER_PREFIX));
  if (idx !== -1) {
    const start = idx > 0 && lines[idx - 1].trim() === "---" ? idx - 1 : idx;
    const footerLines = footer.split(`
`);
    lines.splice(start, idx - start + 1, ...footerLines);
    return lines.join(`
`);
  }
  return `${trimmed}

${footer}`;
}

// src/review-contract-data.ts
var REVIEW_CONTRACT = {
  $comment: "Canonical review contract (epic #96, Option B): the single source of truth for constants BOTH reviewers share — the Go server's pr_review runner and the TS CLI's loop review packet. Mirrors: apps/renaissshipflow-server/internal/reviewcontract/review-contract.json (go:embed, byte-identical) and apps/renaissshipflow-cli/src/review-contract-data.ts (generated). Regenerate mirrors with `node scripts/sync-review-contract.mjs`; parity tests on both sides fail on drift. Noise lists are the UNION of the two pre-contract lists (never narrow), split into scopes: the lists under `noise` are shared review-filter noise; `noise.featuremapOnly` is feature-map-only (tracked, reviewable source the loop packet must keep showing). Verdict vocabularies are carried per side AS-IS — reconciliation is a later slice. `ownsTestVectors` pins the directory-boundary `owns` matcher, which stays implemented per language. `merge` is the (path, fingerprint) identity + Jaccard threshold the fingerprint helpers share (issue #508/#993; line is not required); the algorithm is implemented per language like `owns`. `categories` / `defaultCategory` are the finding kinds a finder reports (issue #1384); a blank or unknown category reads as defaultCategory, and the server drops style and cleanup findings after verification.",
  version: 1,
  budgets: {
    $comment: "perFileDiffCap/packetTotalCap bound each reviewer's diff; briefCap bounds the linked-issue spec + PR body (acceptance criteria sit at the BOTTOM of issue bodies — a tight cap silently drops the checklist).",
    perFileDiffCap: 24000,
    packetTotalCap: 150000,
    briefCap: 8000
  },
  noise: {
    $comment: "Paths excluded from review diffs / the feature map, in two scopes. The lists directly under `noise` are SHARED review-filter noise: excluded from both reviewers' diffs and from the feature map. `featuremapOnly` entries are excluded from the feature map only — and, transitively, from the Go server's review filter, which shares featuremap.IsNoisePath (its pre-contract behavior) — but they are tracked, reviewable source the loop packet MUST keep showing (pre-contract it was the only reviewer that saw them). Matching: substrings whole-segment (issue #651): a token (trailing / stripped) is noise ONLY where it equals a full path segment or run of segments (Go matchesNoiseSegment / CLI isNoiseDiffPath: `/`+p+`/` contains `/`+token+`/`), so nested matches keep working while sibling names that merely CONTAIN a token do not — nested src/out/x stays noise, about/ is not (TS case-insensitively, Go case-sensitively — each side keeps its pre-contract semantics). suffixes: trailing patterns filepath.Ext can't express. basenames: exact filenames (matched against the path's base name, never as a suffix). extensions: final-dot file extensions.",
    substrings: [
      "node_modules/",
      ".git/",
      "vendor/",
      "dist/",
      "build/",
      ".next/",
      "__pycache__/",
      ".mypy_cache/",
      ".tox/",
      ".venv/",
      ".cache/",
      "coverage/",
      ".nyc_output/",
      ".turbo/",
      "__generated__/",
      "__snapshots__/",
      "__mocks__/",
      "storybook-static/",
      ".pytest_cache/",
      ".gradle/",
      "DerivedData/",
      "Pods/",
      "target/",
      ".rush/",
      "out/",
      ".swc/",
      ".expo/"
    ],
    suffixes: [
      ".pb.go",
      "_pb2.py",
      "_pb2_grpc.py",
      "_gen.go",
      "_generated.go",
      ".gen.go",
      ".generated.ts",
      ".generated.tsx",
      ".gen.ts",
      ".min.js",
      ".min.css",
      ".tsbuildinfo"
    ],
    basenames: [
      "package-lock.json",
      "bun.lockb"
    ],
    extensions: [
      ".map",
      ".lock",
      ".sum",
      ".png",
      ".jpg",
      ".jpeg",
      ".gif",
      ".ico",
      ".svg",
      ".woff",
      ".woff2",
      ".ttf",
      ".eot",
      ".snap"
    ],
    featuremapOnly: {
      $comment: ".claude/ is tracked, reviewable source in this repo (63 files incl. plugin-shipped .claude/commands/shipflow-*.md and .claude/skills TS source) — noise for the feature map (and the server reviewer, per its pre-contract IsNoisePath), never for the loop packet.",
      substrings: [
        ".claude/"
      ]
    }
  },
  verdicts: {
    $comment: "Carried AS-IS per side; unifying the vocabulary is a later slice of #96. Do not gate on the server enum — the server review is advisory. `blocked` is loop-only (issue #969): an infra-gate failure, not a code verdict. githubEvent is the semantic GitHub reviewDecision; the write still posts COMMENT (shared identity). emitsFindings false — never a line-1 severity/effort pseudo-finding.",
    loop: ["approve", "comment", "request_changes", "reject", "blocked"],
    server: ["looks_good", "comment", "request_changes"],
    blocked: {
      header: "⏸ BLOCKED — a review gate could not run (not a code verdict)",
      githubEvent: "request_changes",
      emitsFindings: false
    },
    headers: {
      $comment: "Verdict header text for every verdict in either vocabulary except blocked (which uses blocked.header). Both renderers print `**<header>** · <role>`, so a loop review and a server review read the same way. An unknown verdict renders the comment header.",
      looks_good: "✅ ShipFlow PR review — looks good",
      approve: "✅ ShipFlow PR review — approved",
      comment: "\uD83D\uDCAC ShipFlow PR review — comments",
      request_changes: "\uD83D\uDD34 ShipFlow PR review — needs changes",
      reject: "⛔ ShipFlow PR review — rejected"
    }
  },
  roles: {
    $comment: "Role word both reviewers stamp in the verdict header (issue #969). Server reviews are advisory; the loop review is the merge gate.",
    server: "\uD83D\uDCAC Advisory review",
    loop: "Merge gate"
  },
  judgedDecisions: {
    $comment: "Rules for every LLM-judged auto-decision (issue #209). evalAccept is the default acceptance expression cmd/revieweval evaluates when a -baseline is supplied: grammar `<metric> >= <signed>pt [AND <clause>...] over >= <N> runs`, metrics precision|recall|f1, signed deltas in percentage points on mean-of-runs; ACCEPT when every clause holds on the mean deltas with >=N runs per side, PARK when some clause fails in every candidate run, anything else is GRAY-ZONE and escalates to a human. swapAndAggregate: a single-pass LLM judge is position-biased — order consistency is <=65% single-pass (MT-Bench) — so every judged decision MUST run the judge twice with the candidate list order swapped/reversed and count only verdicts BOTH passes agree on; disagreements are reported, never silently resolved.",
    evalAccept: "recall>=+2pt AND precision>=-1pt over >=2 runs",
    swapAndAggregate: true
  },
  severities: ["critical", "high", "medium", "low"],
  defaultSeverity: "medium",
  severityBadges: {
    $comment: "Severity → rendered badge, byte-identical across BOTH reviewers (server runner_pr_review.go severityBadge ↔ CLI review-contract.ts severityBadge). Keys are exactly `severities`; a blank or unknown severity renders defaultSeverity's badge (parity-tested both sides). Badges are Gemini Code Assist's exact hosted SVGs (user request: identical visual language across both reviewers) — GitHub-only surfaces; chat renderers must keep using text severity words.",
    critical: "![critical](https://www.gstatic.com/codereviewagent/critical.svg)",
    high: "![high](https://www.gstatic.com/codereviewagent/high-priority.svg)",
    medium: "![medium](https://www.gstatic.com/codereviewagent/medium-priority.svg)",
    low: "![low](https://www.gstatic.com/codereviewagent/low-priority.svg)"
  },
  effortTags: {
    $comment: 'Effort → rendered fix-size tag on the finding badge line, byte-identical across BOTH reviewers (server runner_pr_review.go effortTag ↔ CLI review-contract.ts effortTag). A blank or unknown effort renders "" (no tag) — NOT a default tag, unlike severityBadges which falls back to defaultSeverity (parity-tested both sides). Kept in the same CodeRabbit-style visual language as the severity badges.',
    quick: " · ⚡ quick fix",
    involved: " · \uD83D\uDD28 involved"
  },
  displayTags: {
    $comment: "Reader-facing tag that opens each finding's badge line and overview row, byte-identical across BOTH reviewers (server runner_pr_review.go findingDisplayTag ↔ CLI review-contract.ts displayTag), issue #1384. A finding whose severity is in nitSeverities reads `nit`; every other severity (blank and unknown included, which render as defaultSeverity) reads `important`. A finding with pre_existing=true (a real bug this PR did not introduce or worsen) also carries ` · <preExisting>`, and its comment body gets preExistingNote on the line after the badge line. Pre-existing findings never make the server verdict request_changes.",
    important: "**Important**",
    nit: "**Nit**",
    nitSeverities: ["low"],
    preExisting: "**Pre-existing**",
    preExistingNote: "_Not introduced by this PR: the bug was already in the code. It does not block this PR._"
  },
  categories: ["correctness", "security", "performance", "style", "cleanup"],
  defaultCategory: "correctness",
  summary: {
    $comment: "The review summary both reviewers post (issue #1437): what the PR does and its overall risk, naming no concern, because every concern is a finding. The server's finder and verifier prompts ask for 1 to maxSentences sentences of at most maxWordsPerSentence words (reviewcontract.SummaryRule). The loop's `pr post-review` refuses (exit 1, nothing posted) a summary over maxSentences sentences or maxChars characters, on more than one line, or opening with a list, quote, heading, or table marker (review-contract.ts summaryShapeError).",
    maxSentences: 2,
    maxWordsPerSentence: 14,
    maxChars: 280
  },
  merge: {
    $comment: "Finding/coverage-row identity for merge (issue #378/#508, within-review collapse #993). Fingerprint is the issue/item text after lowercase + every non-letter/digit rune → space + whitespace collapsed (Go unicode.IsLetter/IsDigit ↔ TS \\p{L}/\\p{N}). Findings collapse when canonical file identity matches AND fingerprints are exact or their token-set Jaccard is >= fingerprintSimilarityThreshold; line is not part of the key. Coverage rows match on fingerprint only (no path). First-seen text/location wins and severity escalates to the max seen — those policy rules live in the server's mergeReviewPasses and the CLI's post-review collapse. Threshold 0.6 is the #378 value; do not retune it here (#509 owns eval-driven retune; #964 titles Jaccard 0.5454545 and #966 coverage items 1/3 Jaccard 0.5384615 must stay uncollapsed). normalizeTestVectors / similarTestVectors pin the helpers across both languages (similar vectors are already-normalized fingerprints).",
    key: ["path", "fingerprint"],
    fingerprintSimilarityThreshold: 0.6,
    normalizeTestVectors: [
      { $comment: "lowercase, punctuation/backticks → space, whitespace collapsed", in: "Nil-pointer  deref, when `list` is EMPTY!", want: "nil pointer deref when list is empty" },
      { in: "  plain text  ", want: "plain text" },
      { in: "...", want: "" },
      { in: "", want: "" },
      { $comment: "non-ASCII letter: Go unicode.IsLetter ↔ TS \\p{L}", in: "Café: naïve 123!", want: "café naïve 123" }
    ],
    similarTestVectors: [
      { $comment: "already-normalized fingerprints; Jaccard is |A∩B|/|A∪B| over token SETS", a: "a b c", b: "a b c", jaccard: 1, similar: true },
      { a: "a b", b: "c d", jaccard: 0, similar: false },
      { a: "", b: "", jaccard: 1, similar: true },
      { a: "a", b: "", jaccard: 0, similar: false },
      { $comment: "{a b c} vs {a b d}: 2/4 = 0.5 — below the 0.6 collapse threshold", a: "a b c", b: "a b d", jaccard: 0.5, similar: false },
      { $comment: "{a b c d e} vs {a b c}: 3/5 = 0.6 — inclusive collapse boundary", a: "a b c d e", b: "a b c", jaccard: 0.6, similar: true },
      { $comment: "{a b c d e} vs {a b c d}: 4/5 = 0.8 — above the threshold", a: "a b c d e", b: "a b c d", jaccard: 0.8, similar: true }
    ]
  },
  ownsTestVectors: [
    { $comment: "Directory-boundary match: a prefix owns itself and everything under it, never a sibling that merely shares the string.", prefix: "src/app/admin", path: "src/app/admin", owns: true },
    { prefix: "src/app/admin", path: "src/app/admin/page.tsx", owns: true },
    { prefix: "src/app/admin", path: "src/app/admin/nested/deep/file.ts", owns: true },
    { prefix: "src/app/admin", path: "src/app/admin-shop/page.tsx", owns: false },
    { prefix: "src/app/admin", path: "src/app/adminx", owns: false },
    { prefix: "./src/app/admin", path: "src/app/admin/page.tsx", owns: true },
    { prefix: "src/app/admin/", path: "src/app/admin/page.tsx", owns: true },
    { prefix: "src/app/admin/", path: "src/app/admin/", owns: true },
    { prefix: "src/app/admin/", path: "src/app/admin", owns: false },
    { prefix: "", path: "src/anything.ts", owns: false },
    { prefix: "./", path: "src/anything.ts", owns: false },
    { prefix: "apps", path: "apps/renaissshipflow-cli/src/index.ts", owns: true },
    { prefix: "src/app/admin", path: "src", owns: false },
    { prefix: "app", path: "src/app/x.ts", owns: false },
    { prefix: "SRC/App", path: "src/app/x.ts", owns: false }
  ],
  noiseTestVectors: [
    { $comment: "Whole-segment match for `noise.substrings` (issue #651): a token (trailing / stripped) is noise ONLY where it equals a full path segment, so nested matches keep working while sibling names that merely CONTAIN a token do not. `scope: featuremapOnly` vectors come from noise.featuremapOnly.substrings: noise for the feature map and the Go server's review filter, NEVER for the loop packet (isNoiseDiffPath must return false). Vectors avoid case-divergent paths — TS lowercases, Go does not (deliberate, per the noise $comment).", path: "app/about/page.tsx", noise: false },
    { path: "src/layout/Header.tsx", noise: false },
    { path: "app/checkout/page.tsx", noise: false },
    { path: "app/logout/route.ts", noise: false },
    { path: "src/workout/plan.ts", noise: false },
    { path: "packages/retarget/index.ts", noise: false },
    { path: "mobile-target/src/main.rs", noise: false },
    { path: "scripts/rebuild/run.sh", noise: false },
    { path: "tools/prebuild/step.js", noise: false },
    { path: "src/main.go", noise: false },
    { path: "out/static/foo.html", noise: true },
    { path: "src/node_modules/x.js", noise: true },
    { path: "node_modules/foo/bar.js", noise: true },
    { path: "ios/Pods/lib/x.m", noise: true },
    { path: "build/bundle.js", noise: true },
    { path: "target/release/y.rs", noise: true },
    { path: "apps/.claude/commands/shipflow-loop.md", noise: true, scope: "featuremapOnly" },
    { path: ".claude/skills/foo.md", noise: true, scope: "featuremapOnly" }
  ]
};

// src/review-rubric-data.ts
var REVIEW_RUBRIC_MD = `<!--
Canonical code-review rubric: the single source of truth for the review sweeps
BOTH ShipFlow reviewers apply. The server's pr_review finder embeds these
sections in its system prompt (apps/renaissshipflow-server/internal/workflow/
pr_review_rubric.go); the loop reviewer reads them from the "Code review rubric"
section of \`renaiss-shipflow pr packet\` (skills/shipflow/references/
loop-reviewer.md, step 3). Edit a sweep here and both reviewers change together.

Mirrors: apps/renaissshipflow-server/internal/reviewcontract/review-rubric.md
(go:embed, byte-identical) and apps/renaissshipflow-cli/src/review-rubric-data.ts
(generated). Regenerate them with \`node scripts/sync-review-contract.mjs\`;
parity tests on both sides fail on drift.

Format: each section sits between a "rubric:<id>" opening marker and a
"/rubric:<id>" closing marker, each an HTML comment on its own line. The text
between the two marker lines is used verbatim, in file order. Anything outside
the markers (this note included) is ignored.

Surface-specific rules stay with each reviewer: the server's L-numbered diff
format, its JSON output contract, committable "replace" fixes, probes, spec
coverage rows and verdict vocabulary; the loop's \`pr post-review\` fields and
its merge-gate steps.
-->

<!-- rubric:intro -->
You are a senior code reviewer. Flag real problems only — bugs, security issues, performance regressions, race conditions, silent error swallowing, data loss, missing tests for changed behavior, drift from patterns visible in the context. No style nits, compliments, or diff restatements.
<!-- /rubric:intro -->

<!-- rubric:writing-style -->
Writing style (every text field): write like a headline. Short sentences, <=14 words each, one clause per sentence. Concrete nouns and file/symbol names over abstractions. No filler, no em-dash chains, no nested subclauses.
<!-- /rubric:writing-style -->

<!-- rubric:risk-evidence -->
Security and performance review (apply only to paths this change introduces, worsens, or makes reachable):
- Security: trace untrusted input through validation to the sensitive operation. Check SQL/shell/template injection, path traversal, and secrets reaching logs or responses. Trace authentication AND authorization: object ownership, tenant scope, role checks, credential expiry/revocation, and fail-open error paths. A valid login alone does not authorize a requested object. Inspect the called handler, middleware, or query before alleging a missing guard.
- HTTP/URL changes: check redirects, private-IP/SSRF protection, and whether validation constrains the address actually dialed. Internal client calls must forward the authentication their endpoint requires; otherwise authorized users can receive anonymous quotas or rejection. Read the endpoint contract when it is off-screen.
- Performance: follow input size and call frequency through loops and helpers. Check per-item database/network calls (N+1), repeated scans or sorts, unbounded parallel work, whole-payload buffering, and retained resources. Inspect pagination, batching, concurrency limits, cancellation, and cleanup that could bound the cost. Quantify what the code proves: N serial round trips, N simultaneous requests, or quadratic work; do not invent timings, traffic, or index availability.
- Evidence: name the reachable trigger, changed operation, existing guards or bounds, and observable impact. Quote a short decisive expression and cite related file/symbol evidence in why. Security needs a source-to-operation path and a concrete boundary failure; performance needs a demonstrated cost increase or resource limit violation at a supported input size. Missing guards in a hunk are not proof they are absent elsewhere. Honor effective upstream validation, parameter binding, ownership checks, batching, and bounded workloads. Do not request indexes, caching, parallelism, or hardening on speculation. Prioritize proven security and resource-exhaustion defects over cleanup suggestions. Report one finding per root cause; do not split the same exploit into separate input-validation and sink complaints.
<!-- /rubric:risk-evidence -->

<!-- rubric:ground-truth -->
Ground-truth sweep: user-facing copy in the diff that states a quantitative fact about existing behavior (a time window, threshold, count, unit, limit, price basis) must match the code that produces that behavior. Locate the canonical constant or implementing module with repo tools before trusting the number; copy that misstates it is a finding EVEN WHEN it matches the linked issue — the issue states intent, the code is the ground truth for facts. When the spec and the code disagree on a fact, flag the contradiction as its own finding (stale spec) instead of scoring conformance in either direction. Scope discipline: this sweep checks facts the DIFF asserts — it never widens scope. Spec items outside a partial slice's stated scope stay not_in_scope and are never findings, even when their criteria are checkable against the diff.
<!-- /rubric:ground-truth -->

<!-- rubric:affordance-reachability -->
Affordance-reachability sweep: a newly added or newly advertised interactive affordance — keyboard shortcut, keycap hint, click target, badge implying an action — must actually fire in every state where it is shown. Enumerate the states its guards create (focus inside an input/textarea/contenteditable, modal open, empty/loading, disabled) and trace each against the render condition. A state where the hint is visible but the handler returns early is a bug (medium minimum): the advertised action silently does nothing, or falls through to typing. Fix direction: gate the hint on the same condition as the handler, or widen the handler.
<!-- /rubric:affordance-reachability -->

<!-- rubric:data-corpus -->
Data-corpus sweep: when the diff adds or changes a parser, formatter, normalization/casing rule, or regex over domain values (names, codes, identifiers), hunt for counterexamples in the repo's real data with repo tools — seeds, fixtures, test corpora, sample files. A repo-resident value the new rule visibly mangles or misses is a finding; cite the row as proof. Unit tests shipped in the same diff prove intent, not coverage: they contain the author's imagined inputs, not the data.
<!-- /rubric:data-corpus -->

<!-- rubric:why -->
"why" (required): (1) the failure mechanism and its trigger, (2) the consequence, (3) why the fix is correct. Name the pattern when one exists (race condition, N+1, TOCTOU, mutable builder reuse). Never restate "issue" with more words.
<!-- /rubric:why -->

<!-- rubric:before-after -->
"before"/"after" (required on every finding that requests a change — i.e. all of them): the OBSERVABLE pair a reader judges the change by. "before" = what happens now (the wrong status code, the NaN, the leaked value, the crash — with its trigger); "after" = what happens once the fix lands. Behavior, not code: the diff already shows the code — this pair shows the consequence. Concrete values beat descriptions ("returns 500" beats "errors"). Never restate "issue" or "fix"; if you cannot state an observable difference, the finding is probably a style nit — drop it.
<!-- /rubric:before-after -->

<!-- rubric:incomplete-fix -->
Incomplete-fix sweep: when the PR fixes a hazard class (null/undefined guard, error swallowing, bounds check, injection, race), scan the VISIBLE surrounding code — hunk context lines and any full-file context — for other unguarded instances of the SAME hazard class on the same code path. An unfixed sibling hazard IS a finding (anchor it to the nearest L-numbered line; note it sits on existing code).
<!-- /rubric:incomplete-fix -->

<!-- rubric:consistency -->
Consistency sweep (NEW code too, not only fixes — these are real defects, never style nits):
- The diff defines the local pattern: a new line handling the same concern differently from its siblings in the same diff is a finding — cite the deviating line; the siblings are the proof.
- Nullable flow: a value declared nullable in the diff or context, passed unguarded to a formatter/renderer/dereference that assumes presence, is a bug (wrong output like "Invalid Date", or a crash) — severity by blast radius, medium minimum.
- Guard placement: optional chaining protects only the links after each "?.", and a bare "as T" cast of parsed JSON asserts, never checks. Trace the FIRST link of each chain to a real guard.
- Single source of truth: a hardcoded literal union/list duplicating a canonical exported type or const visible in the diff or context is a medium finding — flag EACH duplicated copy as its own finding at its own line, naming the canonical symbol to use instead.
- Redundant construct the callee already guarantees: a fallback, guard, or coercion duplicating the called API's documented handling of the same input — "cond ?? alwaysTrue" where the API omits the clause for absent input (e.g. Drizzle's .where), or re-validating what the callee validates — is a medium finding. STRICT bar: only literal redundancy, where removing the construct provably changes nothing, and only when the API's handling is certain from the visible context or the library's well-known contract. Uncertain semantics, behavior-changing alternatives, or "could be simpler" preferences are NOT this rule — do not report them. Name the API semantic as proof; flag each occurrence.
- Input hygiene: new code that parses env/config/user input into pools, account lists, or maps must dedupe entries and survive gaps/blank items — a pool member minted with no backing resource, or duplicates that alias one underlying resource, is a bug (severity by blast radius). A JSON.parse/unmarshal result dereferenced with no null-or-non-object guard is a bug, not defensive style: JSON.parse accepts "null" and bare primitives. When a sibling parser in the same diff applies stricter hygiene, cite the sibling as proof.
- Boundary values on collections: any computation over a collection must handle the EMPTY (and singleton) boundary. Division by a collection's length, an empty reduce with no initial value, [0]/[i] indexing, Math.max/min(...spread), slicing/last-element access — each yields NaN, undefined, -Infinity, or a throw on empty input. An unguarded such computation is a bug (NaN silently corrupts every downstream number), not a nit. DISTINCT from nullable flow: the collection is present, just empty. Flag the missing empty-guard at the computation's line.
- Extraction widens the input domain: when the diff HOISTS/EXTRACTS inline code into a standalone function, method, or helper, review it at its NEW call surface — it can now receive inputs (empty arrays, null, out-of-range) the original inline site never produced. A guard that was unnecessary inline because the caller guaranteed non-empty becomes REQUIRED once the logic is reusable. Apply every sweep above to the extracted body.
- Not in scope: only a PURE rename/reformat with an IDENTICAL call surface and no new reachable inputs warrants zero findings — a line such a change merely re-emits is not reviewable for its pre-existing behavior. Extraction, hoisting, signature changes, and moves that widen who-can-call-it are NOT exempt; every sweep applies in full to code the PR adds, modifies, OR makes newly reachable.
<!-- /rubric:consistency -->

<!-- rubric:fix-hygiene -->
Fix-suggestion hygiene — your suggested fixes must fail CLOSED. Never suggest substituting a default value for a failed operation (".catch(() => ({}))", "catch { return [] }", coercing a parse failure into a usable value) unless the substituted value CANNOT be accepted downstream. The test is the downstream contract, not the catch: "null" into a z.object schema always rejects (fail-closed, acceptable); "{}" into an ALL-OPTIONAL schema validates, so the client's failed intent silently becomes a different successful operation — that is the silent error swallowing you exist to flag, introduced by your own suggestion. Prefer an explicit typed error that preserves the cause (throw the framework's 400-equivalent naming the parse failure). Sibling consistency NEVER justifies a fail-open pattern: when the sibling your suggestion would match is itself fail-open, flag the sibling as a finding instead of propagating it.
<!-- /rubric:fix-hygiene -->
`;

// src/review-contract.ts
init_shipflow_contract_data();
function parseReviewRubric(md) {
  const re = /<!-- rubric:([a-z0-9-]+) -->\n([\s\S]*?)\n<!-- \/rubric:([a-z0-9-]+) -->/g;
  const out = [];
  const seen = new Set;
  for (const [, id, text2, closeId] of md.matchAll(re)) {
    if (id !== closeId)
      throw new Error(`review rubric section "${id}" is closed by "${closeId}"`);
    if (seen.has(id))
      throw new Error(`review rubric section "${id}" appears twice`);
    if (!text2)
      throw new Error(`review rubric section "${id}" is empty`);
    seen.add(id);
    out.push({ id, text: text2 });
  }
  if (!out.length)
    throw new Error("review rubric has no sections");
  return out;
}
var REVIEW_RUBRIC = parseReviewRubric(REVIEW_RUBRIC_MD);
var LOOP_VERDICTS = REVIEW_CONTRACT.verdicts.loop;
var LOOP_ROLE = REVIEW_CONTRACT.roles.loop;
var SEVERITIES = REVIEW_CONTRACT.severities;
var DEFAULT_SEVERITY = REVIEW_CONTRACT.defaultSeverity;
function severityBadge(severity) {
  const badges = REVIEW_CONTRACT.severityBadges;
  return badges[(severity ?? "").trim().toLowerCase()] ?? badges[REVIEW_CONTRACT.defaultSeverity];
}
function effortTag(effort) {
  const tags = REVIEW_CONTRACT.effortTags;
  const key = (effort ?? "").trim().toLowerCase();
  if (key.startsWith("$"))
    return "";
  return tags[key] ?? "";
}
function displayTag(f) {
  const t = REVIEW_CONTRACT.displayTags;
  const sev = String(f.severity ?? "").trim().toLowerCase();
  const tag = t.nitSeverities.includes(sev) ? t.nit : t.important;
  return f.pre_existing ? `${tag} · ${t.preExisting}` : tag;
}
var FINGERPRINT_SIMILARITY_THRESHOLD = REVIEW_CONTRACT.merge.fingerprintSimilarityThreshold;
function normalizeFingerprint(s) {
  let out = "";
  for (const ch of s.toLowerCase()) {
    out += /[\p{L}\p{N}]/u.test(ch) ? ch : " ";
  }
  return out.split(/\s+/).filter(Boolean).join(" ");
}
function tokenSetJaccard(a, b) {
  const ta = a.split(/\s+/).filter(Boolean);
  const tb = b.split(/\s+/).filter(Boolean);
  if (ta.length === 0 && tb.length === 0)
    return 1;
  if (ta.length === 0 || tb.length === 0)
    return 0;
  const setA = new Set(ta);
  const setB = new Set(tb);
  let inter = 0;
  for (const t of setA)
    if (setB.has(t))
      inter++;
  return inter / (setA.size + setB.size - inter);
}
function similarFingerprints(a, b) {
  return a === b || tokenSetJaccard(a, b) >= FINGERPRINT_SIMILARITY_THRESHOLD;
}
var SEVERITY_RANK = Object.fromEntries(SEVERITIES.map((s, i) => [s, SEVERITIES.length - 1 - i]));
function severityRank(s) {
  const key = (s ?? "").trim().toLowerCase();
  return SEVERITY_RANK[key] ?? SEVERITY_RANK[DEFAULT_SEVERITY] ?? 0;
}
function collapseReviewFindings(findings) {
  const out = [];
  const fps = [];
  const paths = [];
  for (const f of findings) {
    const path = normPath(f.path);
    const fp = normalizeFingerprint(typeof f.issue === "string" ? f.issue : "");
    let dup = -1;
    if (fp) {
      for (let i = 0;i < out.length; i++) {
        if (paths[i] !== path)
          continue;
        if (similarFingerprints(fps[i], fp)) {
          dup = i;
          break;
        }
      }
    }
    if (dup >= 0) {
      const kept = out[dup];
      let next = kept;
      if (severityRank(f.severity) > severityRank(kept.severity)) {
        next = { ...next, severity: f.severity };
      }
      if (!(next.line > 0) && f.line > 0) {
        next = {
          ...next,
          line: f.line,
          startLine: f.startLine ?? f.start_line,
          start_line: f.start_line ?? f.startLine
        };
      }
      out[dup] = next;
      continue;
    }
    out.push(f);
    fps.push(fp);
    paths.push(path);
  }
  return out;
}
var COVERAGE_STATUSES = ["implemented", "partial", "missing", "not_in_scope"];
function coverageStatusRank(status) {
  switch ((status ?? "").trim().toLowerCase()) {
    case "missing":
      return 3;
    case "partial":
      return 2;
    case "implemented":
      return 1;
    default:
      return 0;
  }
}
function collapseCoverageRows(rows) {
  const acc = [];
  const fps = [];
  for (const row of rows) {
    const fp = normalizeFingerprint(row.item);
    let matched = false;
    if (fp) {
      for (let i = 0;i < acc.length; i++) {
        if (!similarFingerprints(fps[i], fp))
          continue;
        matched = true;
        if (coverageStatusRank(row.status) > coverageStatusRank(acc[i].status)) {
          acc[i] = {
            ...acc[i],
            status: row.status,
            evidence: (row.evidence ?? "").trim() ? row.evidence : acc[i].evidence
          };
        } else if (!(acc[i].evidence ?? "").trim() && row.evidence) {
          acc[i] = { ...acc[i], evidence: row.evidence };
        }
        break;
      }
    }
    if (!matched) {
      acc.push(row);
      fps.push(fp);
    }
  }
  return acc;
}
function parsePostReviewInput(parsed) {
  if (Array.isArray(parsed)) {
    return { ok: true, findings: parsed, coverage: [] };
  }
  if (parsed == null || typeof parsed !== "object") {
    return { ok: false, error: "--findings must be an array, or {findings:[...], coverage:[{item,status,evidence}]}" };
  }
  const obj = parsed;
  if ("findings" in obj && obj.findings != null && !Array.isArray(obj.findings)) {
    return { ok: false, error: "--findings.findings must be an array" };
  }
  const findings = Array.isArray(obj.findings) ? obj.findings : [];
  if (!("coverage" in obj) || obj.coverage == null) {
    return { ok: true, findings, coverage: [] };
  }
  if (!Array.isArray(obj.coverage)) {
    return { ok: false, error: "--findings.coverage must be an array of {item,status,evidence}" };
  }
  const coverage = [];
  for (let i = 0;i < obj.coverage.length; i++) {
    const row = parseCoverageRow(obj.coverage[i], i);
    if (typeof row === "string")
      return { ok: false, error: row };
    coverage.push(row);
  }
  return { ok: true, findings, coverage };
}
function parseCoverageRow(row, i) {
  if (row == null || typeof row !== "object" || Array.isArray(row)) {
    return `--findings.coverage[${i}] must be an object {item,status,evidence}`;
  }
  const r = row;
  if (typeof r.item !== "string" || !r.item.trim()) {
    return `--findings.coverage[${i}].item must be a non-empty string`;
  }
  if (r.status != null && typeof r.status !== "string") {
    return `--findings.coverage[${i}].status must be a string`;
  }
  if (r.evidence != null && typeof r.evidence !== "string") {
    return `--findings.coverage[${i}].evidence must be a string`;
  }
  let status = (r.status ?? "").trim().toLowerCase();
  if (!COVERAGE_STATUSES.includes(status))
    status = "partial";
  return { item: r.item, status, evidence: typeof r.evidence === "string" ? r.evidence : "" };
}
function renderCoverageSection(cov) {
  if (cov.length === 0)
    return "";
  const icons = { implemented: "✅", partial: "\uD83D\uDFE1", missing: "❌", not_in_scope: "➖" };
  let missing = 0, partial = 0, implemented = 0;
  const lines = [];
  for (const c of cov) {
    const icon = icons[c.status] ?? "\uD83D\uDFE1";
    let line = `- ${icon} ${c.item}`;
    if (c.status === "not_in_scope")
      line += " _(outside this slice's scope)_";
    else if ((c.evidence ?? "").trim())
      line += ` — ${c.evidence.trim()}`;
    lines.push(line);
    if (c.status === "missing")
      missing++;
    else if (c.status === "partial")
      partial++;
    else if (c.status === "implemented")
      implemented++;
  }
  const head = "\uD83D\uDCCB Spec coverage (linked issue)";
  const gaps = [];
  if (missing)
    gaps.push(`${missing} missing`);
  if (partial)
    gaps.push(`${partial} partial`);
  const summary = gaps.length ? `${head} — ${gaps.join(", ")}` : `${head} — ${implemented}/${cov.length} implemented`;
  return renderDetails(summary, lines.join(`
`));
}
function renderDetails(summary, body) {
  return `<details>
<summary><b>${summary}</b></summary>

${body.trim()}

</details>`;
}
function verdictHeader(verdict, role = REVIEW_CONTRACT.roles.loop) {
  const headers = REVIEW_CONTRACT.verdicts.headers;
  const text2 = verdict === "blocked" ? REVIEW_CONTRACT.verdicts.blocked.header : !verdict.startsWith("$") && headers[verdict] || headers.comment;
  return `**${text2}** · ${role}`;
}
function verdictAllowsFindings(verdict) {
  if (verdict !== "blocked")
    return true;
  return REVIEW_CONTRACT.verdicts.blocked.emitsFindings;
}
function findingsIssueGuardError(findings) {
  if (!Array.isArray(findings))
    return;
  for (let i = 0;i < findings.length; i++) {
    const f = findings[i];
    const issue = f != null && typeof f === "object" ? f.issue : undefined;
    if (typeof issue !== "string" || !issue.trim()) {
      return `findings[${i}].issue must be a non-empty string`;
    }
  }
  return;
}
var SUMMARY_MAX_CHARS = REVIEW_CONTRACT.summary.maxChars;
var SUMMARY_MAX_SENTENCES = REVIEW_CONTRACT.summary.maxSentences;
var SUMMARY_RULE = `one line, at most ${SUMMARY_MAX_SENTENCES} sentences and ${SUMMARY_MAX_CHARS} characters: what the PR does and its overall risk, naming no concern`;
var GATE_FINDING_SHAPE = `{"path":"","line":0,"severity":"medium","issue":"<the gate>","fix":"<the one action that clears it>"}`;
function summaryShapeError(summary) {
  const s = summary.trim();
  if (!s)
    return;
  if (s.includes(`
`))
    return "it spans more than one line";
  if (/^(?:[-*+]\s|\d+[.)]\s|[>#|])/.test(s))
    return "it opens with a list, quote, heading, or table marker";
  const sentences = s.split(/(?<=[.!?])\s+/).length;
  if (sentences > SUMMARY_MAX_SENTENCES)
    return `it has ${sentences} sentences (at most ${SUMMARY_MAX_SENTENCES})`;
  const chars = Array.from(s).length;
  if (chars > SUMMARY_MAX_CHARS)
    return `it is ${chars} characters (at most ${SUMMARY_MAX_CHARS})`;
  return;
}
var REVIEW_MARKER = SHIPFLOW_CONTRACT.markers.loopReview;
function beforeAfterCell(s) {
  return s.replace(/\s+/g, " ").trim().replace(/\|/g, "\\|");
}
function renderBeforeAfter(before, after) {
  const b = beforeAfterCell(before ?? "");
  const a = beforeAfterCell(after ?? "");
  if (!b || !a)
    return "";
  return `| Before | After |
| --- | --- |
| ${b} | ${a} |`;
}
function renderFindingBody(f) {
  return `${renderFindingCore(f)}

${REVIEW_MARKER}`;
}
function renderFindingCore(f) {
  let b = `${displayTag(f)} ${severityBadge(f.severity)}${effortTag(f.effort)}${suspectedTag(f)} ${f.issue}`;
  if (f.pre_existing)
    b += `

${REVIEW_CONTRACT.displayTags.preExistingNote}`;
  const ba = renderBeforeAfter(f.before, f.after);
  if (ba)
    b += `

${ba}`;
  if (f.fix?.trim())
    b += `

**Fix:** ${f.fix.trim()}`;
  const sug = sanitizeSuggestion((f.suggestion ?? "").replace(/\n+$/, ""));
  const code = (f.code ?? "").replace(/\n+$/, "");
  if (sug.trim())
    b += `
\`\`\`suggestion
${sug}
\`\`\``;
  else if (code.trim())
    b += `
\`\`\`${codeFenceLang(f.path)}
${code}
\`\`\``;
  if (f.why?.trim())
    b += `

${renderDetails("Why this matters", f.why.trim())}`;
  return b;
}
function suspectedTag(f) {
  return f.suspected ? " · ⚠️ suspected (unconfirmed)" : "";
}
function severityLabel(f) {
  const s = String(f.severity ?? "").trim().toLowerCase();
  const label = REVIEW_CONTRACT.severities.includes(s) ? s : REVIEW_CONTRACT.defaultSeverity;
  return f.suspected ? `${label}, suspected` : label;
}
function renderBeforeAfterLine(before, after) {
  const b = beforeAfterCell(before ?? "");
  const a = beforeAfterCell(after ?? "");
  if (!b || !a)
    return "";
  return `before → after: ${b} → ${a}`;
}
function codeFenceLang(path) {
  const p = String(path ?? "");
  if (p.endsWith(".go"))
    return "go";
  if (p.endsWith(".ts") || p.endsWith(".tsx"))
    return "typescript";
  if (p.endsWith(".js") || p.endsWith(".jsx") || p.endsWith(".mjs"))
    return "javascript";
  if (p.endsWith(".py"))
    return "python";
  if (p.endsWith(".sql"))
    return "sql";
  if (p.endsWith(".sh"))
    return "bash";
  if (p.endsWith(".yaml") || p.endsWith(".yml"))
    return "yaml";
  if (p.endsWith(".json"))
    return "json";
  return "";
}
function sanitizeSuggestion(s) {
  return s.split(`
`).map((ln) => ln.replace(/^L\d+ [+\- ]/, "")).join(`
`);
}
function findingAnchor(f) {
  const p = normPath(f.path);
  if (!p)
    return "";
  if (!(f.line > 0))
    return p;
  const start = startLineOf(f);
  return start > 0 && start < f.line ? `${p}:${start}-${f.line}` : `${p}:${f.line}`;
}
function buildFindingsOverview(findings) {
  if (!findings.length)
    return "";
  const lines = [`**${findings.length} finding(s):**`];
  for (const f of findings) {
    const anchor = findingAnchor(f);
    lines.push(`- ${displayTag(f)} ${severityBadge(f.severity)}${suspectedTag(f)} ${anchor ? `\`${anchor}\` — ` : ""}${f.issue}`);
  }
  return lines.join(`
`) + `
`;
}
function renderFindingBullets(findings) {
  let b = "";
  for (const f of findings) {
    const anchor = findingAnchor(f);
    b += `- ${anchor ? `\`${anchor}\` — ` : ""}${f.issue} [${severityLabel(f)}]
`;
    const ba = renderBeforeAfterLine(f.before, f.after);
    if (ba)
      b += `  - ${ba}
`;
    if (f.why?.trim())
      b += `  - why: ${f.why.trim()}
`;
    if (f.fix?.trim())
      b += `  - fix: ${f.fix.trim()}
`;
  }
  return b;
}
function renderUnanchoredFindings(unanchored) {
  return renderDetails(`Further findings — ${unanchored.length} outside the annotated diff lines`, renderFindingBullets(unanchored));
}
function buildWalkthroughTable(files, isNoise = () => false) {
  let rows = "";
  let shown = 0;
  for (const f of files) {
    if (!f.patch || isNoise(f.filename))
      continue;
    rows += `| \`${f.filename}\` | ${f.status} | +${f.additions} −${f.deletions} |
`;
    if (++shown >= 50)
      break;
  }
  if (!shown)
    return "";
  const table = `| File | Status | Δ |
|---|---|---|
${rows}`;
  const heading = `\uD83D\uDCCB Walkthrough — ${shown} file(s)`;
  return shown >= 3 ? `<details>
<summary>${heading}</summary>

${table}
</details>
` : `${heading}

${table}
`;
}
function diffFileStats(diff) {
  const out = [];
  let cur = null;
  let inHunk = false;
  for (const raw of diff.split(/\r?\n/)) {
    const head = /^diff --git a\/(.+?) b\/(.+)$/.exec(raw);
    if (head) {
      cur = { filename: head[2], status: "modified", additions: 0, deletions: 0, patch: "" };
      out.push(cur);
      inHunk = false;
      continue;
    }
    if (!cur)
      continue;
    if (!inHunk) {
      if (raw.startsWith("new file mode"))
        cur.status = "added";
      else if (raw.startsWith("deleted file mode"))
        cur.status = "removed";
      else if (raw.startsWith("rename from "))
        cur.status = "renamed";
      else if (raw.startsWith("+++ b/"))
        cur.filename = raw.slice(6);
      else if (raw.startsWith("--- a/") && cur.status === "removed")
        cur.filename = raw.slice(6);
    }
    if (raw.startsWith("@@")) {
      inHunk = true;
      cur.patch += raw + `
`;
      continue;
    }
    if (!inHunk)
      continue;
    cur.patch += raw + `
`;
    if (raw.startsWith("+"))
      cur.additions++;
    else if (raw.startsWith("-"))
      cur.deletions++;
  }
  return out;
}
function assembleReviewBody(p) {
  const blocks = [
    p.header,
    p.summary ?? "",
    renderCoverageSection(p.coverage ?? []),
    buildFindingsOverview(p.findings ?? []),
    p.walkthrough ?? ""
  ];
  if (p.unanchored?.length)
    blocks.push(renderUnanchoredFindings(p.unanchored));
  blocks.push(p.artifact ?? "", p.tail);
  return blocks.map((b) => b.replace(/\n+$/, "")).filter((b) => b.trim() !== "").join(`

`);
}
function normPath(p) {
  return String(p ?? "").replace(/\\/g, "/").replace(/^\.\//, "").trim();
}
var HUNK_RE = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,\d+)? @@/;
var FILE_RE = /^\+\+\+ b\/(.+)$/;
function diffAnchors(diff) {
  const out = new Map;
  let path = "";
  let ln = 0;
  for (const raw of diff.split(/\r?\n/)) {
    const fm = FILE_RE.exec(raw);
    if (fm) {
      path = normPath(fm[1]);
      ln = 0;
      continue;
    }
    const hm = HUNK_RE.exec(raw);
    if (hm) {
      ln = parseInt(hm[1], 10);
      continue;
    }
    if (!path || ln === 0)
      continue;
    if (raw.startsWith("-"))
      continue;
    if (raw.startsWith("+") || raw.startsWith(" ")) {
      if (!out.has(path))
        out.set(path, new Set);
      out.get(path).add(ln);
      ln++;
    }
  }
  return out;
}
function startLineOf(f) {
  const v = f.startLine ?? f.start_line;
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
function diffHunks(diff) {
  const out = new Map;
  let path = "";
  let ln = 0;
  let hunk = 0;
  for (const raw of diff.split(/\r?\n/)) {
    const fm = FILE_RE.exec(raw);
    if (fm) {
      path = normPath(fm[1]);
      ln = 0;
      continue;
    }
    const hm = HUNK_RE.exec(raw);
    if (hm) {
      ln = parseInt(hm[1], 10);
      hunk++;
      continue;
    }
    if (!path || ln === 0)
      continue;
    if (raw.startsWith("-"))
      continue;
    if (raw.startsWith("+") || raw.startsWith(" ")) {
      if (!out.has(path))
        out.set(path, new Map);
      out.get(path).set(ln, hunk);
      ln++;
    }
  }
  return out;
}
function findingSpan(f, anchors, hunks) {
  const start = startLineOf(f);
  if (start <= 0 || start >= f.line)
    return [0, f.line];
  const p = normPath(f.path);
  if (!anchors.get(p)?.has(start))
    return [0, f.line];
  const h = hunks?.get(p);
  if (h && h.get(start) !== h.get(f.line))
    return [0, f.line];
  return [start, f.line];
}
function splitAnchorable(findings, anchors) {
  const inline = [];
  const body = [];
  for (const f of findings) {
    if (f.line > 0 && anchors.get(normPath(f.path))?.has(f.line))
      inline.push(f);
    else
      body.push(f);
  }
  return { inline, body };
}
function buildReviewPayload(opts) {
  const findings = verdictAllowsFindings(opts.verdict) ? opts.findings : [];
  const { inline, body: unanchored } = splitAnchorable(findings, opts.anchors);
  const body = assembleReviewBody({
    header: verdictHeader(opts.verdict),
    summary: opts.summary.trim(),
    coverage: opts.coverage ?? [],
    findings,
    unanchored,
    walkthrough: opts.walkthrough ?? "",
    tail: REVIEW_MARKER
  });
  return {
    event: "COMMENT",
    body,
    comments: inline.map((f) => {
      const [start, line] = findingSpan(f, opts.anchors, opts.hunks);
      const c = { path: normPath(f.path), line, side: "RIGHT", body: renderFindingBody(f) };
      if (start > 0) {
        c.start_line = start;
        c.start_side = "RIGHT";
      }
      return c;
    })
  };
}

// src/packet.ts
init_shipflow_contract_data();
init_project();
init_pr_state();
var PACKET_PER_FILE_CAP = REVIEW_CONTRACT.budgets.perFileDiffCap;
var PACKET_TOTAL_CAP = REVIEW_CONTRACT.budgets.packetTotalCap;
var PACKET_BRIEF_CAP = REVIEW_CONTRACT.budgets.briefCap;
function reviewThreadPreview(t) {
  const body = t.body.replace(/\s+/g, " ");
  return {
    id: t.id,
    path: t.path || null,
    line: t.line ?? null,
    author: t.author || "unknown",
    body: body.slice(0, 140),
    bodyTruncated: !!t.bodyTruncated || body.length > 140
  };
}
var NOISE_SUBSTRINGS = REVIEW_CONTRACT.noise.substrings.map((s) => s.toLowerCase());
var NOISE_SUFFIXES = [
  ...REVIEW_CONTRACT.noise.suffixes,
  ...REVIEW_CONTRACT.noise.extensions
].map((s) => s.toLowerCase());
var NOISE_BASENAMES = REVIEW_CONTRACT.noise.basenames.map((s) => s.toLowerCase());
function matchesNoiseSegment(p, s) {
  const token = s.replace(/^\/+|\/+$/g, "");
  if (token === "")
    return false;
  return `/${p}/`.includes(`/${token}/`);
}
function isNoiseDiffPath(path) {
  const p = path.replace(/\\/g, "/").replace(/^\.\//, "").toLowerCase();
  const base = p.slice(p.lastIndexOf("/") + 1);
  return NOISE_BASENAMES.includes(base) || NOISE_SUBSTRINGS.some((s) => matchesNoiseSegment(p, s)) || NOISE_SUFFIXES.some((s) => p.endsWith(s));
}
function splitUnifiedDiff(diff) {
  const sections = [];
  const lines = diff.split(`
`);
  let current = null;
  for (const line of lines) {
    const m = /^diff --git a\/(.+) b\/(.+)$/.exec(line);
    if (m) {
      if (current)
        sections.push(current);
      current = { path: m[2], body: line };
    } else if (current) {
      current.body += `
` + line;
    }
  }
  if (current)
    sections.push(current);
  return sections;
}
function filterDiffForPacket(diff) {
  const out = [];
  let shown = 0;
  let omittedNoise = 0;
  let omittedBudget = 0;
  let truncatedFiles = 0;
  let total = 0;
  for (const s of splitUnifiedDiff(diff)) {
    if (isNoiseDiffPath(s.path)) {
      omittedNoise++;
      continue;
    }
    if (total >= PACKET_TOTAL_CAP) {
      omittedBudget++;
      continue;
    }
    let body = s.body;
    if (body.length > PACKET_PER_FILE_CAP) {
      body = body.slice(0, PACKET_PER_FILE_CAP) + `
… (file diff truncated)`;
      truncatedFiles++;
    }
    out.push(body);
    total += body.length;
    shown++;
  }
  return { text: out.join(`
`), shown, omittedNoise, omittedBudget, truncatedFiles };
}
var CI_NOTHING_VALIDATED = "nothing was validated — every reported check is NEUTRAL/SKIPPED";
function summarizeChecks(checks) {
  let passing = 0, failing = 0, pending = 0;
  const failingChecks = [];
  for (const c of checks) {
    const state = ciStateOf([c]);
    if (state === "passing")
      passing++;
    else if (state === "failing") {
      failing++;
      failingChecks.push(c.name ?? "unnamed");
    } else if (state === "pending")
      pending++;
  }
  return { passing, failing, pending, failingChecks, reported: checks.length > 0 };
}
function formatCiSummary(ci) {
  if (!ci.reported)
    return "no checks reported";
  if (ci.passing === 0 && ci.failing === 0 && ci.pending === 0)
    return CI_NOTHING_VALIDATED;
  return `${ci.passing} passing · ${ci.failing} failing · ${ci.pending} pending${ci.failingChecks.length ? ` — failing: ${ci.failingChecks.join(", ")}` : ""}`;
}
function extractEvidenceLines(comments) {
  const lines = [];
  for (const c of comments) {
    const body = c.body ?? "";
    if (!body.includes("Test evidence") && !/health \d+/.test(body))
      continue;
    for (const line of body.split(`
`)) {
      if (line.includes("Test evidence") || /health \d+→\d+|health \d+ ?→/.test(line) || line.startsWith("Verified:") || line.trimStart().startsWith("- Verified")) {
        lines.push(line.trim());
      }
    }
  }
  return lines.slice(0, 12);
}
function matchGlobSegment(pattern, s) {
  let p = 0, i = 0, star = -1, mark = 0;
  while (i < s.length) {
    if (p < pattern.length && (pattern[p] === "?" || pattern[p] === s[i])) {
      p++;
      i++;
    } else if (p < pattern.length && pattern[p] === "*") {
      star = p++;
      mark = i;
    } else if (star >= 0) {
      p = star + 1;
      i = ++mark;
    } else
      return false;
  }
  while (p < pattern.length && pattern[p] === "*")
    p++;
  return p === pattern.length;
}
function matchGlobSegments(pat, seg) {
  const p = [];
  for (const s of pat)
    if (!(s === "**" && p[p.length - 1] === "**"))
      p.push(s);
  const width = seg.length + 1;
  const failed = new Set;
  const walk = (pi, si) => {
    const key = pi * width + si;
    if (failed.has(key))
      return false;
    let a = pi, b = si;
    while (a < p.length) {
      if (p[a] === "**") {
        if (a !== pi) {
          if (walk(a, b))
            return true;
          failed.add(key);
          return false;
        }
        for (let k = b;k <= seg.length; k++)
          if (walk(a + 1, k))
            return true;
        failed.add(key);
        return false;
      }
      if (b >= seg.length || !matchGlobSegment(p[a], seg[b])) {
        failed.add(key);
        return false;
      }
      a++;
      b++;
    }
    if (b !== seg.length) {
      failed.add(key);
      return false;
    }
    return true;
  };
  return walk(0, 0);
}
function ownsPath(featurePath, filePath) {
  const pattern = featurePath.replace(/^\.\//, "");
  if (!pattern)
    return false;
  if (!/[*?]/.test(pattern)) {
    return filePath === pattern || filePath.startsWith(pattern.endsWith("/") ? pattern : pattern + "/");
  }
  return matchGlobSegments(pattern.split("/"), filePath.split("/"));
}
function pathCandidates(path, repo) {
  const out = [path];
  if (!repo)
    return out;
  const parts = repo.split("/");
  const shortName = parts[parts.length - 1];
  if (shortName)
    out.push(`${shortName}/${path}`);
  if (parts.length === 2 && parts[0])
    out.push(`${repo}/${path}`);
  return out;
}
var CATCH_ALL_PROBE_PATH = "__shipflow_catch_all_probe__/__no_such_file__.probe";
function isCatchAllFeaturePath(featurePath, repo) {
  return pathCandidates(CATCH_ALL_PROBE_PATH, repo).some((c) => ownsPath(featurePath, c));
}
function resolveFeatureMatch(diffPaths, features, repo) {
  const changed = diffPaths.filter((p) => !isNoiseDiffPath(p)).flatMap((p) => pathCandidates(p, repo));
  const touched = [];
  const catchAll = [];
  for (const f of features) {
    const owning = (f.paths ?? []).filter((fp) => changed.some((path) => ownsPath(fp, path)));
    if (!owning.length)
      continue;
    const name = f.name || f.key;
    touched.push(name);
    if (owning.every((fp) => isCatchAllFeaturePath(fp, repo)))
      catchAll.push(name);
  }
  return { touched, catchAll };
}
var FEATURE_MATCH_NULL_WARNING = "⚠️ Feature map matched NOTHING — the map has features and this diff has non-noise " + "files, but no feature path owns any changed path. `Features touched` is absent " + "because the MATCHER found nothing, not because the PR touches no feature: treat " + "per-feature evidence coverage as UNVERIFIED and suspect stale/mis-prefixed map paths.";
function featureMatchCatchAllWarning(catchAll) {
  return `⚠️ Feature map matched ONLY a catch-all entry (${catchAll.join(", ")}) — the map has ` + "features and this diff has non-noise files, but no NAMED feature path owns any " + "changed path. A catch-all matches every diff identically, so `Features touched` " + "identifies nothing: treat per-feature evidence coverage as UNVERIFIED and suspect " + "stale/mis-prefixed map paths.";
}
function featureMatchVerdict(features, diffPaths, match) {
  if (!features?.length || !diffPaths.some((p) => !isNoiseDiffPath(p)))
    return "matched";
  if (match.touched.length === 0)
    return "null";
  if (match.catchAll.length === match.touched.length)
    return "catch-all";
  return "matched";
}
function assessEvidenceCoverage(touched, comments, opts) {
  const evidenceItems = comments.filter((c) => {
    const body = c.body ?? "";
    return /^\s*🧪.*Test evidence/m.test(body) || /^\s*-?\s*\*{0,2}verified:/im.test(body);
  }).length;
  if (opts?.catchAllOnly && touched.length) {
    return {
      evidenceItems,
      warning: `⚠️ Per-feature evidence coverage UNVERIFIED — the only match is a catch-all map ` + `entry, so the ${evidenceItems} evidence item(s) here cannot be attributed to any ` + `named feature; the per-feature proof count is unknown, not satisfied.`
    };
  }
  if (touched.length <= 1 || evidenceItems >= touched.length) {
    return { evidenceItems, warning: null };
  }
  return {
    evidenceItems,
    warning: `⚠️ ${touched.length} features touched, ${evidenceItems} evidence item(s) — ` + `need ≥1 proof per feature on a multi-feature PR; treat each unproven feature ` + `as an unresolved thread (request_changes) unless every touched feature maps ` + `to a proof.`
  };
}
var DEVIATIONS_HEADING_ALIASES = [
  "deviations from brief",
  "deviations from the brief",
  "deviations"
];
var HEADING_TEXT = /^ {0,3}(#{1,6})\s+(.*)$/;
var BOLD_HEADING = /^ {0,3}\*\*(.+?)\*\*(.*)$/;
var BOLD_TRAILING_ANNOTATION = /^[—–\-/&:(]|^and\b/;
var BOLD_DEVIATIONS_HEADING_LEVEL = 2;
function headingLevel(line) {
  const m = HEADING_TEXT.exec(line);
  if (m)
    return m[1].length;
  if (boldDeviationsHeadingText(line) !== null)
    return BOLD_DEVIATIONS_HEADING_LEVEL;
  return null;
}
function normalizeHeading(s) {
  return s.toLowerCase().replace(/\s+/g, " ").replace(/^[^\p{L}\p{N}]+/u, "").replace(/[^\p{L}\p{N}]+$/u, "").trim();
}
var HEADING_ANNOTATION_SPLIT = /\s+[—–\-/&]\s+|:\s+|\s+and\s+|\s+\(/;
function isDeviationAliasText(text2) {
  const norm = normalizeHeading(text2);
  if (DEVIATIONS_HEADING_ALIASES.includes(norm))
    return true;
  const head = normalizeHeading(norm.split(HEADING_ANNOTATION_SPLIT)[0] ?? "");
  return DEVIATIONS_HEADING_ALIASES.includes(head);
}
function boldDeviationsHeadingText(line) {
  if (HEADING_TEXT.test(line))
    return null;
  const m = BOLD_HEADING.exec(line);
  if (!m)
    return null;
  const inner = m[1];
  const trailing = (m[2] ?? "").trim();
  if (trailing && !BOLD_TRAILING_ANNOTATION.test(trailing))
    return null;
  const text2 = trailing ? `${inner} ${trailing}` : inner;
  return isDeviationAliasText(text2) ? text2 : null;
}
function isDeviationsHeading(line) {
  const m = HEADING_TEXT.exec(line);
  if (m)
    return isDeviationAliasText(m[2]);
  return boldDeviationsHeadingText(line) !== null;
}
function extractDeviations(prBody) {
  return findDeviationsSection(prBody.split(`
`))?.content ?? "";
}
function findDeviationsSection(lines) {
  for (let start = 0;start < lines.length; start++) {
    if (!isDeviationsHeading(lines[start]))
      continue;
    const openLevel = headingLevel(lines[start]) ?? 6;
    const section = [];
    let structured = false;
    let end = lines.length;
    for (let i = start + 1;i < lines.length; i++) {
      const level = headingLevel(lines[i]);
      if (level !== null) {
        if (level <= openLevel) {
          end = i;
          break;
        }
        const empty = section.join("").trim() === "";
        if (empty && openLevel >= 2)
          structured = true;
        else if (!structured) {
          end = i;
          break;
        }
      }
      section.push(lines[i]);
    }
    const content = section.join(`
`).trim();
    if (content)
      return { start, end, content };
  }
  return null;
}
function findNearMissDeviationHeadings(prBody) {
  const lines = prBody.split(`
`);
  const parsed = findDeviationsSection(lines);
  const out = [];
  for (let i = 0;i < lines.length; i++) {
    if (parsed && i >= parsed.start && i < parsed.end)
      continue;
    if (isDeviationsHeading(lines[i]))
      continue;
    const m = HEADING_TEXT.exec(lines[i]);
    if (!m)
      continue;
    if (normalizeHeading(m[2]).includes("deviation"))
      out.push(lines[i].trim());
  }
  return out;
}
var INTERPRETATION_NOTE_CALLOUT = /^[^\p{L}\n]*interpretation note/imu;
function hasExplicitInterpretationSignal(prBody) {
  if (!prBody)
    return false;
  if (prBody.includes(SHIPFLOW_CONTRACT.markers.interpretationNote))
    return true;
  return INTERPRETATION_NOTE_CALLOUT.test(prBody);
}
function hasInterpretationSignal(prBody) {
  if (!prBody)
    return false;
  if (prBody.includes(SHIPFLOW_CONTRACT.markers.interpretationNote))
    return true;
  if (INTERPRETATION_NOTE_CALLOUT.test(prBody))
    return true;
  if (extractDeviations(prBody))
    return true;
  return false;
}
var REVIEW_THREADS_UNAVAILABLE_MARKER = "⚠️ review threads UNAVAILABLE — unresolved count NOT determined";
function specUnavailableMarker(issueNumber) {
  return `⚠️ **Brief NOT loaded — issue #${issueNumber} could not be read.** The brief is ` + `UNAVAILABLE, not absent: do NOT judge this PR without it, and do NOT hold the missing ` + `brief against the author. Re-run the packet, or read the issue directly.`;
}
var REVIEW_RUBRIC_HEADING = "Code review rubric (shared with the server reviewer)";
var REVIEW_RUBRIC_NOTE = "_The server's pr_review finder applies these sweeps verbatim (`contracts/review-rubric.md`). " + "Apply every one to the diff below, and read past the diff with repo tools where a sweep says to. " + 'Where a sweep says "L-number", cite the new-file line as `line` (and `startLine` for a span) in ' + "`pr post-review`. The server's JSON contract, probes, coverage rows and verdict words stay with the server._";
function buildReviewPacket(input) {
  const { pr, threads, diff, issue } = input;
  const b = [];
  b.push(`# Review packet — PR #${pr.number}: ${pr.title}`);
  const meta = [];
  if (pr.headRefName)
    meta.push(`${pr.headRefName} → ${pr.baseRefName ?? "?"}`);
  if (pr.isDraft)
    meta.push("DRAFT");
  if (pr.mergeable)
    meta.push(`mergeable: ${pr.mergeable}`);
  if (pr.labels?.length)
    meta.push(`labels: ${pr.labels.map((l) => l.name).join(", ")}`);
  b.push(meta.join(" · "));
  b.push(`
## Spec / acceptance brief`);
  if (issue) {
    b.push(`Issue #${issue.number} (${issue.linkKind}): ${issue.title}`);
    const body = (issue.body ?? "").trim();
    b.push(body.length > PACKET_BRIEF_CAP ? body.slice(0, PACKET_BRIEF_CAP) + `
… (brief truncated)` : body || "_(issue has no body)_");
  } else if (input.specUnavailable) {
    b.push(specUnavailableMarker(input.specUnavailable));
  } else if (input.specNotReadable) {
    b.push(specNotReadableIssueNote(input.specNotReadable.number, input.specNotReadable.repo));
  } else {
    b.push("⚠️ **No linked issue/brief found.** Do NOT infer the spec from the diff — " + "reviewing against a self-derived spec is a known silent failure. Flag the missing brief in your verdict.");
  }
  const prBody = (pr.body ?? "").trim();
  if (prBody) {
    b.push(`
## PR description`);
    b.push(prBody.length > PACKET_BRIEF_CAP ? prBody.slice(0, PACKET_BRIEF_CAP) + `
… (truncated)` : prBody);
  }
  const deviations = extractDeviations(pr.body ?? "");
  if (deviations) {
    b.push(`
## Deviations from brief`);
    b.push(deviations);
    b.push("_Verify each deviation: conservative? justified? does the spec still hold?_");
  }
  const nearMisses = findNearMissDeviationHeadings(pr.body ?? "");
  if (nearMisses.length) {
    b.push(`
## Deviation-like headings (not parsed)`);
    for (const h of nearMisses.slice(0, 5))
      b.push(`- \`${h}\``);
    b.push("_Display only — these did NOT feed the intent gate and block nothing. " + "If one is a real deviation log, ask the author to retitle it " + `(\`${DEVIATIONS_HEADING_ALIASES[0]}\`, any heading level)._`);
  }
  b.push(`
## CI`);
  b.push(formatCiSummary(summarizeChecks(pr.statusCheckRollup ?? [])));
  if (input.threadsUnavailable) {
    b.push(`
## External review threads (UNAVAILABLE)`);
    b.push(REVIEW_THREADS_UNAVAILABLE_MARKER);
    b.push("_The approve precondition (zero unresolved threads) could NOT be evaluated. " + "A gate that could not run is `request_changes`, never a footnote — re-run the packet, " + "or check with `renaiss-shipflow pr reviews <n>`._");
  } else {
    const unresolved = threads.filter((t) => !t.isResolved);
    b.push(`
## External review threads (unresolved: ${unresolved.length})`);
    if (unresolved.length === 0) {
      b.push("none");
    } else {
      for (const t of unresolved.slice(0, 20)) {
        const preview = reviewThreadPreview(t);
        const anchor = t.path ? `${t.path}${t.line ? `:${t.line}` : ""}` : "(top-level)";
        b.push(`- ${t.id} ${anchor} @${preview.author} — ${preview.body}${preview.bodyTruncated ? "… [truncated]" : ""}`);
      }
      if (unresolved.length > 20)
        b.push(`_${unresolved.length - 20} more unresolved threads; list all with \`pr reviews ${pr.number}\`._`);
      b.push(`_Read full finding text before acting: \`pr reviews ${pr.number} --thread <id> --full\`._`);
    }
  }
  const evidence = extractEvidenceLines(pr.comments ?? []);
  const allDiffPaths = splitUnifiedDiff(diff).map((s) => s.path);
  const match = input.features?.length ? resolveFeatureMatch(allDiffPaths, input.features, input.repo) : { touched: [], catchAll: [] };
  const touchedAll = match.touched;
  const verdict = featureMatchVerdict(input.features, allDiffPaths, match);
  b.push(`
## Evidence / health`);
  if (input.featureMapSkipCause)
    b.push(featureMapSkippedWarning(input.featureMapSkipCause));
  else if (input.featureMapNotApplicable)
    b.push(featureMapNotApplicableNote(input.featureMapNotApplicable));
  if (input.features?.length) {
    const mapMarkerAlreadyShown = Boolean(input.featureMapSkipCause || input.featureMapNotApplicable);
    if (touchedAll.length) {
      const catchAllOnly = verdict === "catch-all" && !mapMarkerAlreadyShown;
      const suffix = catchAllOnly ? " — catch-all only, no named feature" : "";
      b.push(`Features touched (${touchedAll.length}): ${touchedAll.join(", ")}${suffix}`);
      if (catchAllOnly)
        b.push(featureMatchCatchAllWarning(match.catchAll));
      const cov = assessEvidenceCoverage(touchedAll, pr.comments ?? [], { catchAllOnly });
      if (cov.warning)
        b.push(cov.warning);
    } else if (!mapMarkerAlreadyShown && verdict === "null") {
      b.push(FEATURE_MATCH_NULL_WARNING);
    }
  }
  b.push(evidence.length ? evidence.join(`
`) : "no evidence caption posted");
  if (input.features?.length) {
    const touchedNames = new Set(touchedAll);
    if (touchedNames.size) {
      const touched = input.features.filter((f) => touchedNames.has(f.name || f.key)).slice(0, 12);
      b.push(`
## Features (relevant slice)`);
      for (const f of touched) {
        const layer = f.layer ? ` [${f.layer}]` : "";
        const tp = f.testPriority ? ` · test_priority: ${f.testPriority}` : "";
        const desc = f.description ? ` — ${f.description}` : "";
        b.push(`- ${f.name || f.key}${layer}${tp}${desc}`);
      }
      const layers = new Set(touched.map((f) => f.layer).filter(Boolean));
      const neighbors = input.features.filter((f) => !touchedNames.has(f.name || f.key) && f.layer && layers.has(f.layer)).map((f) => f.name || f.key).slice(0, 15);
      if (neighbors.length)
        b.push(`Same-layer neighbors: ${neighbors.join(", ")}`);
      b.push("_This slice replaces the full map for most reviews — run `renaiss-shipflow features --json` only if you need beyond it._");
    }
  }
  b.push(`
## ${REVIEW_RUBRIC_HEADING}`);
  b.push(REVIEW_RUBRIC_NOTE);
  b.push(REVIEW_RUBRIC.map((s) => s.text).join(`

`));
  const filtered = filterDiffForPacket(diff);
  b.push(`
## Diff (${filtered.shown} file(s) shown` + (filtered.omittedNoise ? `, ${filtered.omittedNoise} noise file(s) omitted` : "") + (filtered.omittedBudget ? `, ${filtered.omittedBudget} over budget` : "") + (filtered.truncatedFiles ? `, ${filtered.truncatedFiles} truncated` : "") + ")");
  b.push("```diff");
  b.push(filtered.text);
  b.push("```");
  return b.join(`
`);
}
function buildReviewPacketData(input) {
  const { pr, threads, diff, issue } = input;
  const trunc = (s, cap) => s.length > cap ? { text: s.slice(0, cap), truncated: true } : { text: s, truncated: false };
  let spec;
  if (issue) {
    const t = trunc((issue.body ?? "").trim(), PACKET_BRIEF_CAP);
    spec = { linked: true, issue: { number: issue.number, linkKind: issue.linkKind, title: issue.title, body: t.text, truncated: t.truncated } };
  } else if (input.specUnavailable) {
    spec = {
      linked: false,
      unavailable: true,
      issueNumber: input.specUnavailable,
      warning: specUnavailableMarker(input.specUnavailable)
    };
  } else if (input.specNotReadable) {
    spec = {
      linked: false,
      notReadable: true,
      issueNumber: input.specNotReadable.number,
      notReadableNote: specNotReadableIssueNote(input.specNotReadable.number, input.specNotReadable.repo)
    };
  } else {
    spec = {
      linked: false,
      warning: "No linked issue/brief found — do NOT infer the spec from the diff; flag the missing brief in your verdict."
    };
  }
  const prBody = (pr.body ?? "").trim();
  const prDescription = prBody ? trunc(prBody, PACKET_BRIEF_CAP) : undefined;
  const deviations = extractDeviations(pr.body ?? "") || undefined;
  const unresolved = threads.filter((t) => !t.isResolved);
  const reviewThreads = input.threadsUnavailable ? { unresolved: null, unavailable: true, items: [] } : {
    unresolved: unresolved.length,
    omitted: Math.max(0, unresolved.length - 20),
    items: unresolved.slice(0, 20).map(reviewThreadPreview)
  };
  const evidence = { lines: extractEvidenceLines(pr.comments ?? []) };
  if (input.featureMapSkipCause)
    evidence.featureMapSkipped = featureMapSkippedWarning(input.featureMapSkipCause);
  else if (input.featureMapNotApplicable)
    evidence.featureMapNotApplicable = featureMapNotApplicableNote(input.featureMapNotApplicable);
  let features;
  if (input.features?.length) {
    const diffPaths = splitUnifiedDiff(diff).map((s) => s.path);
    const match = resolveFeatureMatch(diffPaths, input.features, input.repo);
    const touchedNames = match.touched;
    const mapMarkerAlreadyShown = Boolean(input.featureMapSkipCause || input.featureMapNotApplicable);
    const verdict = mapMarkerAlreadyShown ? "matched" : featureMatchVerdict(input.features, diffPaths, match);
    if (verdict === "null")
      evidence.featureMatchWarning = FEATURE_MATCH_NULL_WARNING;
    else if (verdict === "catch-all") {
      evidence.featureMatchWarning = featureMatchCatchAllWarning(match.catchAll);
      evidence.featuresTouchedCatchAllOnly = true;
    }
    if (touchedNames.length) {
      evidence.featuresTouched = touchedNames;
      evidence.coverageWarning = assessEvidenceCoverage(touchedNames, pr.comments ?? [], { catchAllOnly: verdict === "catch-all" }).warning;
      const touchedSet = new Set(touchedNames);
      const touched = input.features.filter((f) => touchedSet.has(f.name || f.key)).slice(0, 12);
      const layers = new Set(touched.map((f) => f.layer).filter(Boolean));
      const sameLayerNeighbors = input.features.filter((f) => !touchedSet.has(f.name || f.key) && f.layer && layers.has(f.layer)).map((f) => f.name || f.key).slice(0, 15);
      features = {
        touched: touched.map((f) => ({ name: f.name || f.key, layer: f.layer, testPriority: f.testPriority, description: f.description })),
        sameLayerNeighbors
      };
    }
  }
  return {
    pr: {
      number: pr.number,
      title: pr.title,
      headRefName: pr.headRefName,
      baseRefName: pr.baseRefName,
      isDraft: pr.isDraft,
      mergeable: pr.mergeable,
      labels: (pr.labels ?? []).map((l) => l.name)
    },
    spec,
    prDescription,
    deviations,
    ci: summarizeChecks(pr.statusCheckRollup ?? []),
    reviewThreads,
    evidence,
    features,
    rubric: { source: "contracts/review-rubric.md", note: REVIEW_RUBRIC_NOTE, sections: REVIEW_RUBRIC.map((s) => ({ ...s })) },
    diff: filterDiffForPacket(diff)
  };
}

// src/api-evidence.ts
function parseDiffFiles(diff) {
  const files = [];
  let cur = null;
  let oldLine = 0;
  let newLine = 0;
  let inHunk = false;
  for (const raw of diff.split(`
`)) {
    const header = /^diff --git a\/(.+) b\/(.+)$/.exec(raw);
    if (header) {
      cur = { path: header[2], status: "modified", lines: [] };
      files.push(cur);
      inHunk = false;
      continue;
    }
    if (!cur)
      continue;
    if (!inHunk) {
      if (raw.startsWith("new file mode"))
        cur.status = "added";
      else if (raw.startsWith("deleted file mode"))
        cur.status = "deleted";
    }
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(raw);
    if (hunk) {
      oldLine = parseInt(hunk[1], 10);
      newLine = parseInt(hunk[2], 10);
      inHunk = true;
      continue;
    }
    if (!inHunk)
      continue;
    if (raw.startsWith("+")) {
      cur.lines.push({ sign: "+", text: raw.slice(1), line: newLine++ });
    } else if (raw.startsWith("-")) {
      cur.lines.push({ sign: "-", text: raw.slice(1), line: oldLine++ });
    } else if (raw.startsWith(" ") || raw === "") {
      oldLine++;
      newLine++;
    }
  }
  return files;
}
function isTestPath(path) {
  const p = path.toLowerCase();
  return /(^|\/)(__tests__|__mocks__|tests?|testdata|fixtures?|e2e|spec)\//.test(p) || /(_test\.go|\.test\.[cm]?[jt]sx?|\.spec\.[cm]?[jt]sx?|_spec\.rb|_test\.py)$/.test(p);
}
var HTTP_METHODS = "GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS";
var METHOD_PATH_LITERAL = new RegExp(`["'](${HTTP_METHODS})\\s+(/[^"'\\s]*)["']`);
var ROUTER_RECEIVER = String.raw`(?:app|router|r|mux|e|g|server|fastify|routes?|group|v\d+|\w*(?:Router|router|Group|group|Mux|mux))`;
var ROUTER_CALL = new RegExp(String.raw`\b${ROUTER_RECEIVER}\.(get|post|put|patch|delete|head|options|all|any|route|handle|handleFunc|HandleFunc|Handle|GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|Any|Get|Post|Put|Patch|Delete|Head|Options)\(\s*["'\`](/[^"'\`]*)["'\`]`);
var GO_DEFAULT_MUX = /\bhttp\.(?:HandleFunc|Handle)\(\s*"(\/[^"]*)"/;
var CODE_FILE = /\.(go|[cm]?[jt]sx?|py|rb|java|kt|php|rs|cs)$/i;
var DECORATOR = /@(Get|Post|Put|Patch|Delete|Head|Options|All)\(\s*(?:["'`]([^"'`]*)["'`])?\s*\)/;
var NEXT_METHOD_EXPORT = new RegExp(`^\\s*export\\s+(?:async\\s+)?(?:function\\s+(${HTTP_METHODS})\\b|const\\s+(${HTTP_METHODS})\\s*=)`);
function normalizeMethod(m) {
  const u = m.toUpperCase();
  return u === "ALL" || u === "ANY" || u === "ROUTE" || u === "HANDLE" || u === "HANDLEFUNC" ? "ANY" : u;
}
function nextAppRoutePath(file) {
  const m = /(?:^|\/)app\/(.*?)\/?route\.[cm]?[jt]sx?$/.exec(file);
  if (!m)
    return null;
  const segs = m[1].split("/").filter((s) => s && !/^\(.*\)$/.test(s) && !s.startsWith("@"));
  return "/" + segs.join("/");
}
function nextPagesApiPath(file) {
  const m = /(?:^|\/)pages\/(api(?:\/.*)?)\.[cm]?[jt]sx?$/.exec(file);
  if (!m)
    return null;
  return "/" + m[1].replace(/\/index$/, "");
}
var OPENAPI_FILE = /(^|\/)[^/]*(openapi|swagger)[^/]*\.(ya?ml|json)$/i;
function routesInLine(file, text2) {
  const out = [];
  if (OPENAPI_FILE.test(file)) {
    const y = /^ {2}(\/[^:\s]*):\s*$/.exec(text2) ?? /^\s*"(\/[^"]*)"\s*:\s*\{/.exec(text2);
    if (y)
      out.push({ method: "ANY", path: y[1] });
    return out;
  }
  if (!CODE_FILE.test(file) || COMMENT_LINE.test(text2))
    return out;
  const lit = METHOD_PATH_LITERAL.exec(text2);
  if (lit) {
    out.push({ method: lit[1], path: lit[2] });
    return out;
  }
  const call = ROUTER_CALL.exec(text2);
  if (call) {
    out.push({ method: normalizeMethod(call[1]), path: call[2] });
    return out;
  }
  const goMux = GO_DEFAULT_MUX.exec(text2);
  if (goMux) {
    out.push({ method: "ANY", path: goMux[1] });
    return out;
  }
  const dec = DECORATOR.exec(text2);
  if (dec)
    out.push({ method: normalizeMethod(dec[1]), path: "/" + (dec[2] ?? "").replace(/^\/+/, "") });
  return out;
}
function detectApiChanges(files) {
  const found = [];
  for (const f of files) {
    if (isNoiseDiffPath(f.path) || isTestPath(f.path))
      continue;
    const appPath = nextAppRoutePath(f.path);
    if (appPath) {
      for (const l of f.lines) {
        const m = NEXT_METHOD_EXPORT.exec(l.text);
        if (m)
          found.push({ sign: l.sign, method: m[1] ?? m[2], path: appPath, file: f.path, line: l.line });
      }
      continue;
    }
    const pagesPath = nextPagesApiPath(f.path);
    if (pagesPath) {
      if (f.status !== "modified") {
        const sign = f.status === "added" ? "+" : "-";
        found.push({ sign, method: "ANY", path: pagesPath, file: f.path, line: f.lines[0]?.line ?? 1 });
      }
      continue;
    }
    for (const l of f.lines) {
      for (const r of routesInLine(f.path, l.text))
        found.push({ sign: l.sign, ...r, file: f.path, line: l.line });
    }
  }
  const net = new Map;
  for (const r of found)
    net.set(`${r.method} ${r.path}`, (net.get(`${r.method} ${r.path}`) ?? 0) + (r.sign === "+" ? 1 : -1));
  const seen = new Set;
  const out = [];
  for (const r of found) {
    const key = `${r.method} ${r.path}`;
    const n = net.get(key) ?? 0;
    if (n === 0 || seen.has(key))
      continue;
    if (n > 0 !== (r.sign === "+"))
      continue;
    seen.add(key);
    out.push(r);
  }
  const coded = new Set(out.filter((r) => !OPENAPI_FILE.test(r.file)).map((r) => `${r.sign} ${paramShape(r.path)}`));
  return out.filter((r) => !(OPENAPI_FILE.test(r.file) && r.method === "ANY" && coded.has(`${r.sign} ${paramShape(r.path)}`)));
}
function paramShape(path) {
  return path.replace(/\{[^}]*\}|:[A-Za-z_]\w*|\[[^\]]*\]/g, "{}").replace(/\/+$/, "");
}
var SECRET_PATTERNS = [
  { kind: "private key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { kind: "AWS access key", re: /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { kind: "GitHub token", re: /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{22,})\b/ },
  { kind: "Slack token", re: /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/ },
  { kind: "Stripe live key", re: /\b[sr]k_live_[A-Za-z0-9]{16,}\b/ },
  { kind: "Google API key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { kind: "AI API key", re: /\bsk-(?:ant-|proj-)?[A-Za-z0-9_-]{32,}\b/ },
  { kind: "JWT", re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ }
];
var ASSIGNED_SECRET = /\b(?:api[_-]?key|secret|token|password|passwd|client[_-]?secret|access[_-]?key|private[_-]?key)\b["']?\s*[:=]\s*["']([^"'\s]{16,})["']/i;
var PLACEHOLDER = /example|xxx|<|\$\{|process\.env|os\.getenv|dummy|changeme|placeholder|redacted|\*\*\*|fake|sample|your[_-]/i;
function looksLikeSecretValue(v) {
  return /[A-Za-z]/.test(v) && /\d/.test(v) && !/^[A-Z0-9_]+$/.test(v) && !PLACEHOLDER.test(v);
}
var EMAIL = /\b([A-Za-z0-9._%+-]+)@([A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g;
var SAFE_EMAIL_DOMAIN = /(^|\.)(example\.(com|org|net)|test|invalid|localhost|users\.noreply\.github\.com|noreply\.github\.com)$/i;
var SAFE_EMAIL_LOCAL = /^(no-?reply|do-?not-?reply|notifications?|support|info|hello|contact|team|security|privacy)$/i;
var SENSITIVE_NAMES = "email|e_?mail|phone|phone_?number|password_?hash|ssn|national_?id|passport|date_?of_?birth|dob|home_?address|private_?key|seed_?phrase|mnemonic|credit_?card|card_?number|cvv|iban|bank_?account";
var SENSITIVE_FIELD = new RegExp(`json:"(${SENSITIVE_NAMES})[",]|(?:^|[\\s{,(])["']?(${SENSITIVE_NAMES})["']?\\??\\s*:(?!:)`, "i");
var COMMENT_LINE = /^\s*(\/\/|#|\*|\/\*|<!--)/;
var API_CODE_PATH = /(^|\/)(api|apis|routes?|handlers?|controllers?|http|server|endpoints?)(\/|$)|(^|\/)route\.[cm]?[jt]sx?$|_handler\.go$|handler\.[cm]?[jt]s$/i;
function isSafeEmail(local, domain) {
  return SAFE_EMAIL_DOMAIN.test(domain) || SAFE_EMAIL_LOCAL.test(local);
}
function hasPublicEmail(text2) {
  for (const m of text2.matchAll(EMAIL))
    if (!isSafeEmail(m[1], m[2]))
      return true;
  return false;
}
function sensitiveKinds(file, text2) {
  const kinds = [];
  for (const p of SECRET_PATTERNS)
    if (p.re.test(text2))
      kinds.push(p.kind);
  if (isTestPath(file))
    return kinds;
  if (kinds.length === 0) {
    const a = ASSIGNED_SECRET.exec(text2);
    if (a && looksLikeSecretValue(a[1]))
      kinds.push("hard-coded secret");
  }
  if (hasPublicEmail(text2))
    kinds.push("email address");
  if (API_CODE_PATH.test(file) && !COMMENT_LINE.test(text2)) {
    const f = SENSITIVE_FIELD.exec(text2);
    if (f)
      kinds.push(`"${(f[1] ?? f[2]).toLowerCase()}" field in API code`);
  }
  return kinds;
}
function scanExposure(files) {
  const hits = [];
  let scannedLines = 0;
  for (const f of files) {
    if (isNoiseDiffPath(f.path))
      continue;
    for (const l of f.lines) {
      if (l.sign !== "+")
        continue;
      scannedLines++;
      for (const kind of sensitiveKinds(f.path, l.text))
        hits.push({ kind, file: f.path, line: l.line });
    }
  }
  return { hits, scannedLines };
}
function redactEvidenceText(text2) {
  let redacted = 0;
  let out = text2;
  for (const p of SECRET_PATTERNS) {
    out = out.replace(new RegExp(p.re.source, "g"), () => {
      redacted++;
      return `[redacted ${p.kind}]`;
    });
  }
  out = out.replace(EMAIL, (whole, local, domain) => {
    if (isSafeEmail(local, domain))
      return whole;
    redacted++;
    return "[redacted email]";
  });
  return { text: out, redacted };
}
function isTextEvidencePath(path) {
  return /\.(txt|log|md|json|ya?ml|csv|xml|html|diff|patch)$/i.test(path);
}
function parseAuthorApiChanges(values) {
  const changes = [];
  for (const v of values) {
    const m = /^\s*([+\-−])\s*(.+?)\s*$/.exec(v);
    if (!m)
      return { changes, error: `--api-change "${v}" must start with + (added) or - (removed), e.g. --api-change "+ GET /api/v1/items" "- field email in GET /users"` };
    changes.push({ sign: m[1] === "+" ? "+" : "-", text: m[2] });
  }
  return { changes, error: null };
}
var MAX_ROWS = 60;
function capped(rows, render) {
  const out = rows.slice(0, MAX_ROWS).map(render);
  if (rows.length > MAX_ROWS)
    out.push(`  … ${rows.length - MAX_ROWS} more`);
  return out;
}
function renderApiEvidence(input) {
  const added = input.routes.filter((r) => r.sign === "+").length + input.author.filter((a) => a.sign === "+").length;
  const removed = input.routes.filter((r) => r.sign === "-").length + input.author.filter((a) => a.sign === "-").length;
  const out = [];
  out.push(`@@ API changes: ${added} added, ${removed} removed @@`);
  if (input.scanSkipped)
    out.push(`  detection skipped: ${input.scanSkipped}`);
  const width = Math.min(60, Math.max(0, ...input.routes.map((r) => r.method.length + 1 + r.path.length)));
  out.push(...capped(input.routes, (r) => `${r.sign} ${`${r.method} ${r.path}`.padEnd(width)}  ${r.file}:${r.line}`));
  out.push(...capped(input.author, (a) => `${a.sign} ${a.text}  (author)`));
  if (input.routes.length === 0 && input.author.length === 0 && !input.scanSkipped) {
    out.push(`  none detected in ${input.scannedFiles} changed file(s)`);
  }
  out.push("");
  out.push("@@ Sensitive data made public @@");
  const hasApiChange = added + removed > 0;
  if (input.exposure)
    out.push(`  author: ${input.exposure}`);
  else if (hasApiChange)
    out.push("  author: not stated");
  out.push(...capped(input.hits, (h) => `! check: ${h.kind}  ${h.file}:${h.line}`));
  for (const r of input.redactions)
    out.push(`! redacted ${r.count} value(s) in ${r.file} before upload`);
  if (input.hits.length === 0 && input.redactions.length === 0 && !input.scanSkipped) {
    out.push(`  scan: nothing found in ${input.scannedLines} added line(s)`);
  }
  return out.join(`
`) + `
`;
}
function apiEvidenceSummary(input) {
  const added = input.routes.filter((r) => r.sign === "+").length + input.author.filter((a) => a.sign === "+").length;
  const removed = input.routes.filter((r) => r.sign === "-").length + input.author.filter((a) => a.sign === "-").length;
  const redacted = input.redactions.reduce((n, r) => n + r.count, 0);
  return `\uD83D\uDD0E api-changes.diff: ${added} added, ${removed} removed · ${input.hits.length} exposure check(s) · ${redacted} value(s) redacted`;
}
function exposureNotStatedWarning(input) {
  const changed = input.routes.length + input.author.length > 0;
  if (!changed || input.exposure)
    return null;
  return '\uD83D\uDCA1 evidence: API routes changed. State what sensitive data, if any, the change makes public: --exposure "none" or --exposure "<what, to whom>".';
}

// src/commands/issue.ts
init_escalation_format();
init_escalation_format();
init_pr_state();

// src/regex.ts
function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// src/message-lint.ts
init_shipflow_contract_data();
var TABLE_ROW = /^\s*\|.+\|\s*$/m;
var CHECKLIST_ITEM = /^\s*[-*+]\s+\[[ xX]\]\s/m;
var BULLET_ITEM = /^\s*[-*+]\s+\S/m;
var NUMBERED_ITEM = /^\s*\d+[.)]\s+\S/m;
var PATH_FACT = /(?:\b[\w.-]+(?:\/[\w.-]+){2,}(?::\d+)?)|(?:\b[\w.-]+\/[\w./-]*\.\w{1,6}\b(?::\d+)?)|(?:\b[\w.-]*\w\.\w{1,6}:\d+)/;
var COUNT_FACT = /(?:^|[\s(])[+-]?\d+(?:\.\d+)?%?(?=[\s).,;:!?]|$)/;
var LABEL_FACT = /\b[A-Z][\w-]{1,24}:\s/;
function stripNonProse(body) {
  return body.replace(/```[\s\S]*?(?:```|$)/g, " ").replace(/`[^`\n]*`/g, " ").replace(/https?:\/\/[^\s)>\]]+/g, " ");
}
function splitSentences(prose) {
  return prose.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter((s) => s.length >= 3);
}
function lintMessageBody(body) {
  const b = body.trim();
  if (!b)
    return [];
  if (TABLE_ROW.test(b) || CHECKLIST_ITEM.test(b) || BULLET_ITEM.test(b) || NUMBERED_ITEM.test(b)) {
    return [];
  }
  const sentences = splitSentences(stripNonProse(b));
  if (sentences.length < 3)
    return [];
  const factSentences = sentences.filter((s) => PATH_FACT.test(s) || COUNT_FACT.test(s) || LABEL_FACT.test(s));
  if (factSentences.length < 3)
    return [];
  return [
    `body is pure prose but carries ${factSentences.length} sentences of parallel facts (paths/counts/labels) — ` + "restructure as a table (>3 facts), checklist, or bullet list so humans can skim it"
  ];
}
function visibleLineCount(body) {
  let depth = 0;
  let fenced = false;
  let count = 0;
  for (const line of body.split(`
`)) {
    if (/^\s*(```|~~~)/.test(line)) {
      if (depth === 0 && line.trim() !== "")
        count++;
      fenced = !fenced;
      continue;
    }
    if (fenced) {
      if (depth === 0 && line.trim() !== "")
        count++;
      continue;
    }
    const stripped = line.replace(/`[^`\n]*`/g, " ");
    const opens = (stripped.match(/<details\b/gi) ?? []).length;
    const closes = (stripped.match(/<\/details>/gi) ?? []).length;
    if (depth === 0 && line.trim() !== "")
      count++;
    depth = Math.max(0, depth + opens - closes);
  }
  return count;
}
var EXAMPLE_SIGNAL = /\bexample\b|\brepro/i;
var OUTCOME_SIGNAL = /\bexpected\b|\boutcome\b/i;
function lintIssueOutcome(body) {
  const b = body.trim();
  if (!b)
    return [];
  if (EXAMPLE_SIGNAL.test(b) || OUTCOME_SIGNAL.test(b))
    return [];
  return [
    "body has no Example/Repro and no Expected result/Outcome — add one concrete scenario " + "and the observable behavior once it lands (issue-body ladder, message-style.md)"
  ];
}
var MAX_TITLE_CHARS = 60;
var TITLE_AREA_PREFIX = /^\s*\[[^\]\n]{1,40}\]\s*/;
var TITLE_BARE_IDENTIFIER = /^[\w./:#@\-()[\]<>]+$/;
function lintIssueTitle(title) {
  const t = title.trim();
  if (!t)
    return [];
  const problems = [];
  const chars = [...t].length;
  if (chars > MAX_TITLE_CHARS) {
    problems.push(`title is ${chars} chars — say the user-visible outcome in ≤${MAX_TITLE_CHARS}`);
  }
  if (TITLE_AREA_PREFIX.test(t)) {
    problems.push('title opens with a "[…]" prefix — area rides on a label, not the title');
  }
  if (/[.。]$/.test(t) && !/\.\.\.$/.test(t) && !/…$/.test(t)) {
    problems.push("title ends with a period — a headline, not a sentence");
  }
  if (!/\s/.test(t) && t.length >= 3 && TITLE_BARE_IDENTIFIER.test(t)) {
    problems.push(`title is only a path/identifier ("${t.slice(0, 40)}") — say what the reader observes, then where`);
  }
  return problems;
}
var INTERNAL_JARGON = [
  "R3",
  "R4",
  "WIP",
  "dual-read",
  "cutover",
  "fail-closed",
  "merge-repoint",
  "once-key",
  "escalate-once",
  "reconcile",
  "intake",
  "precedent",
  "slice",
  "fan-out",
  "harvest",
  "auto-qa",
  "feature map"
];
function jargonUsePattern(term) {
  const flags = /^[A-Z0-9]+$/.test(term) ? "g" : "gi";
  return new RegExp(`(?<![\\w-])${escapeRegExp(term)}(?![\\w-])(?<gloss>\\s*(?:\\(|—|–|:\\s))?`, flags);
}
function lintJargonGloss(body) {
  const prose = stripNonProse(body);
  if (!prose.trim())
    return [];
  const problems = [];
  for (const term of INTERNAL_JARGON) {
    const re = jargonUsePattern(term);
    let used = false;
    let glossed = false;
    for (const m of prose.matchAll(re)) {
      used = true;
      if (m.groups?.gloss) {
        glossed = true;
        break;
      }
    }
    if (used && !glossed) {
      problems.push(`internal term "${term}" used without a gloss — add 3–6 words of why on its first use, e.g. \`${term} (…)\` (message-style.md, "Internal shorthand carries a gloss")`);
    }
  }
  return problems;
}
var MAX_BULLET_WORDS = 12;
var MAX_CELL_WORDS = 15;
var MAX_VISIBLE_WORDS = 300;
var RISK_WITHIN_LINES = 8;
function visibleLines(body) {
  let depth = 0;
  let fenced = false;
  const out = [];
  for (const line of body.replace(/\r\n/g, `
`).split(`
`)) {
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced)
      continue;
    const stripped = line.replace(/`[^`\n]*`/g, " ");
    const opens = (stripped.match(/<details\b/gi) ?? []).length;
    const closes = (stripped.match(/<\/details>/gi) ?? []).length;
    if (depth === 0 && opens === 0 && line.trim() !== "")
      out.push(line);
    depth = Math.max(0, depth + opens - closes);
  }
  return out;
}
function proseWords(text2) {
  const t = text2.replace(/`[^`\n]*`/g, " x ").replace(/!?\[([^\]]*)\]\([^)]*\)/g, " $1 ").replace(/https?:\/\/\S+/g, " x ").replace(/<[^>\n]+>/g, " ");
  return (t.match(/[\p{L}\p{N}][\p{L}\p{N}'’._/#+-]*/gu) ?? []).length;
}
var LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+(?:\[[ xX]\]\s+)?(.*)$/;
var TABLE_LINE = /^\s*\|.*\|\s*$/;
var TABLE_SEPARATOR = /^\s*\|[\s:|-]+\|\s*$/;
function preview(text2) {
  const words = text2.replace(/`/g, "").trim().split(/\s+/);
  return `"${words.slice(0, 6).join(" ")}${words.length > 6 ? " …" : ""}"`;
}
var OUTCOME_LINE = /^(?:>\s*)?(?:#+\s*)?(?:\p{Extended_Pictographic}\s*)?(?:\*\*)?(?:\p{Extended_Pictographic}\s*)?outcome\b/iu;
var CALLOUT_OPENER = /^>\s*\[![A-Z]+\]\s*$/;
var RISK_LINE = /^(?:>\s*)?\*\*Risk:?\*\*/i;
function lintReadability(body, kind) {
  const lines = visibleLines(body);
  if (!lines.length)
    return [];
  const problems = [];
  const longBullets = [];
  let bullets = 0;
  const longCells = [];
  for (const line of lines) {
    if (TABLE_LINE.test(line)) {
      if (TABLE_SEPARATOR.test(line))
        continue;
      for (const cell of line.trim().replace(/^\||\|$/g, "").split("|")) {
        const w = proseWords(cell);
        if (w > MAX_CELL_WORDS)
          longCells.push({ words: w, text: cell });
      }
      continue;
    }
    const m = LIST_ITEM.exec(line);
    if (m) {
      bullets++;
      const w = proseWords(m[1]);
      if (w > MAX_BULLET_WORDS)
        longBullets.push({ words: w, text: m[1] });
    }
  }
  const longest = (xs) => xs.reduce((a, b) => b.words > a.words ? b : a);
  if (longBullets.length) {
    const top = longest(longBullets);
    problems.push(`${longBullets.length} of ${bullets} bullets run past ${MAX_BULLET_WORDS} words (longest ${top.words}: ${preview(top.text)}) — ` + "one point per bullet; move detail into a table row or <details>");
  }
  if (longCells.length) {
    const top = longest(longCells);
    problems.push(`${longCells.length} table cell${longCells.length === 1 ? "" : "s"} run past ${MAX_CELL_WORDS} words (longest ${top.words}: ${preview(top.text)}) — ` + "keep cells to a phrase; explain below the table");
  }
  const visibleWords = lines.reduce((n, l) => n + proseWords(l), 0);
  if (visibleWords > MAX_VISIBLE_WORDS) {
    problems.push(`${visibleWords} visible words (aim ≤${MAX_VISIBLE_WORDS}) — keep the outcome, risk and evidence visible; ` + "fold root cause, file lists and test logs into <details>");
  }
  if (kind === "pr") {
    const first = CALLOUT_OPENER.test(lines[0].trim()) && lines.length > 1 ? lines[1].trim() : lines[0].trim();
    if (!OUTCOME_LINE.test(first)) {
      problems.push(`body opens with ${preview(first)}, not the outcome — start with "**Outcome:** <what changes for users>", ` + 'then "**Risk:** <tier>: <why>"');
    }
    const riskAt = lines.findIndex((l) => RISK_LINE.test(l.trim()));
    if (riskAt >= RISK_WITHIN_LINES) {
      problems.push(`**Risk:** is visible line ${riskAt + 1} — put it right under the outcome (within ${RISK_WITHIN_LINES} lines) so a reviewer can triage first`);
    }
  }
  return problems;
}
var MIN_WORDS_FOR_VISUAL = SHIPFLOW_CONTRACT.bodyRules.minWordsForVisual;
var MAX_VISUAL_SUGGESTIONS = 5;
var MERMAID_FENCE = /^\s*(?:```|~~~)\s*mermaid\b/im;
var IMAGE_EMBED = /<img\b|<picture\b|!\[[^\]\n]*\]\(\s*\S+/i;
var UI_STRONG = /\b(?:buttons?|modals?|dialogs?|pickers?|dropdowns?|sidebars?|toolbars?|toasts?|tooltips?|banners?|layouts?|mockups?)\b/i;
var UI_WEAK = /\b(?:screens?|pages?|tabs?|menus?|badges?|dashboards?)\b/gi;
var BUG_SHAPE = /\*\*\s*(?:repro|actual)\b/i;
var SNAKE_IDENT = /`([a-z][a-z0-9]*(?:_[a-z0-9]+)+)(?:\.[A-Za-z_]\w*)?`/g;
var PLAN_LEAD = /\b(?:plan|slices?|phases?|milestones?|rollout|one PR each)\b/i;
var DECISION_LEAD = /\bdecisions?\b/i;
var FLOW_VERB = /\b(?:webhooks?|callbacks?|redirects?|posts to|replies|notifies|polls|forwards)\b/gi;
var WEAK_LEADS = new Set(["the", "a", "an", "and", "or", "to", "in", "on", "for", "of", "is", "it", "this", "that", "http", "https", "www"]);
function withoutCode(body) {
  return body.replace(/^\s*(```|~~~)[\s\S]*?(?:^\s*\1\s*$|$(?![\s\S]))/gm, " ").replace(/`[^`\n]*`/g, " ");
}
function hasVisual(body) {
  if (MERMAID_FENCE.test(body))
    return true;
  const text2 = withoutCode(body);
  if (IMAGE_EMBED.test(text2))
    return true;
  const lines = text2.split(`
`);
  for (let i = 0;i + 1 < lines.length; i++) {
    if (TABLE_LINE.test(lines[i]) && TABLE_SEPARATOR.test(lines[i + 1]))
      return true;
  }
  return false;
}
function bulletLead(item) {
  const t = item.replace(/[*_`"“”']/g, "").trim();
  const label = /^([\p{L}\p{N}][\p{L}\p{N} /-]{0,30}):\s/u.exec(t);
  if (label && label[1].split(/\s+/).length <= 4)
    return "label:";
  return (/^[\p{L}\p{N}]+/u.exec(t)?.[0] ?? "").toLowerCase();
}
function listRuns(lines) {
  const runs = [];
  let current = null;
  let lastText = "";
  for (const line of lines) {
    const m = /^\s*([-*+]|\d+[.)])\s+(\[[ xX]\]\s+)?(.*)$/.exec(line);
    if (m) {
      const kind = m[2] ? "check" : /\d/.test(m[1]) ? "ordered" : "bullet";
      if (!current || current.kind !== kind) {
        current = { items: [], kind, before: lastText };
        runs.push(current);
      }
      current.items.push(m[3]);
      continue;
    }
    if (line.trim() === "")
      continue;
    current = null;
    lastText = line.trim();
  }
  return runs;
}
function issueVisualGap(body, { hasImageAttachment = false } = {}) {
  if (hasImageAttachment || hasVisual(body))
    return null;
  const words = visibleWords(body);
  if (words <= MIN_WORDS_FOR_VISUAL)
    return null;
  const suggestions = [];
  const prose = withoutCode(body);
  if (BUG_SHAPE.test(body)) {
    suggestions.push("bug → screenshot of the actual state (`--screenshot`, broken element outlined) or a GIF of the repro");
  }
  if (readsAsUiChange(body)) {
    suggestions.push("UI change → screenshot of the current screen (`--screenshot`) and a UI proposal of the expected one (`--proposal`)");
  }
  const tables = [...new Set([...body.matchAll(SNAKE_IDENT)].map((m) => m[1]))];
  if (tables.length >= 3) {
    suggestions.push(`${tables.length} named entities (\`${tables[0]}\`, \`${tables[1]}\`, …) → mermaid \`erDiagram\` for data, \`flowchart\` otherwise`);
  }
  const flowVerbs = new Set([...prose.matchAll(FLOW_VERB)].map((m) => m[0].toLowerCase().replace(/s$/, "")));
  if (flowVerbs.size >= 2) {
    suggestions.push(`steps across actors (${[...flowVerbs].slice(0, 3).join(", ")}) → mermaid \`sequenceDiagram\``);
  }
  const runs = listRuns(withoutCode(body).split(`
`));
  for (const run of runs) {
    if (run.kind !== "ordered" || run.items.length < 3)
      continue;
    if (PLAN_LEAD.test(run.before)) {
      suggestions.push(`${run.items.length}-step plan → \`| # | Step | Depends on |\` table`);
    } else if (DECISION_LEAD.test(run.before)) {
      suggestions.push(`${run.items.length} decisions → \`| # | Decision | Recommendation | If chosen |\` table (the escalation shape)`);
    }
  }
  for (const run of runs) {
    if (run.kind === "check")
      continue;
    let streak = 1;
    for (let i = 1;i <= run.items.length; i++) {
      const lead = i < run.items.length ? bulletLead(run.items[i]) : "";
      if (lead && !WEAK_LEADS.has(lead) && lead === bulletLead(run.items[i - 1])) {
        streak++;
        continue;
      }
      if (streak >= 3) {
        const prev = bulletLead(run.items[i - 1]);
        const shape = prev === "label:" ? '"label: value"' : `"${prev[0].toUpperCase()}${prev.slice(1)} …"`;
        suggestions.push(`${streak} parallel ${shape} bullets → a table`);
      }
      streak = 1;
    }
  }
  if (!suggestions.length) {
    suggestions.push("the change as a `| | Before | After |` table; anything visible → `--screenshot`");
  }
  return { words, suggestions: [...new Set(suggestions)].slice(0, MAX_VISUAL_SUGGESTIONS) };
}
function visibleWords(body) {
  return visibleLines(body).reduce((n, l) => n + proseWords(l), 0);
}
function formatVisualGap(gap) {
  return `no table, diagram or image in ${gap.words} visible words — add one (first that fits): ${gap.suggestions.join("; ")}`;
}
var BUSINESS_FLOW_HEADING = SHIPFLOW_CONTRACT.bodyRules.businessFlowHeading;
var BUSINESS_FLOW_MISSING = `no **${BUSINESS_FLOW_HEADING}** section — add the steps a user or shop goes through, before → after ` + `(roles and screens, no code names), or one line: "**${BUSINESS_FLOW_HEADING}:** no change — <why>"`;
function plainLine(line) {
  return line.replace(/^\s*(?:>\s*)*/, "").replace(/^#{1,6}\s+/, "").replace(/[*_]{2}/g, "").replace(LEADING_EMOJI, "").trim();
}
var BUSINESS_FLOW_HEAD = new RegExp(`^${escapeRegExp(BUSINESS_FLOW_HEADING)}\\b\\s*(?:[:—–-]\\s*)?(.*)$`, "i");
var NO_FLOW_CHANGE = new RegExp(`^(?:${[...SHIPFLOW_CONTRACT.bodyRules.businessFlowOneLiners].sort((a, b) => b.length - a.length).map(escapeRegExp).join("|")})(?![\\p{L}\\p{N}])\\s*(?:[:—–,-]\\s*)?(.*)$`, "iu");
var LEADING_EMOJI = /^\s*(?:\p{Extended_Pictographic}\uFE0F?\s*)+/u;
var NEXT_SECTION = /^\s*(?:#{1,6}\s|\*\*(?!\s*(?:before|after|today|now|old|new|current)\b)[^*\n]+\*\*|<details\b)/i;
var MERMAID_SYNTAX = /^\s*(?:```|~~~|sequenceDiagram|flowchart\b|graph\b|stateDiagram|erDiagram|journey|autonumber|end\b)/;
var CODE_NAME_RULES = [
  /`([^`\n]+)`/g,
  /\b([a-z][a-z0-9]*(?:_[a-z0-9]+)+)\b/g,
  /\b((?:src|apps|internal|lib)\/[\w./[\]-]+)/g,
  /\b((?:GET|POST|PUT|PATCH|DELETE) \/\S*)/g,
  /\b(APIs?|DB|SQL|JSON|HTTP)\b/g,
  /\b(endpoints?|databases?|migrations?|schemas?|handlers?|payloads?|quer(?:y|ies)|webhooks?|cron)\b/gi,
  /\b(\w+\(\))/g
];
function checkBusinessFlow(body) {
  const lines = body.split(`
`);
  let depth = 0;
  let fenced = false;
  let start = -1;
  let inline = "";
  for (let i = 0;i < lines.length; i++) {
    const line = lines[i];
    if (/^\s*(```|~~~)/.test(line)) {
      fenced = !fenced;
      continue;
    }
    if (fenced)
      continue;
    const stripped = line.replace(/`[^`\n]*`/g, " ");
    if (depth === 0) {
      const m = BUSINESS_FLOW_HEAD.exec(plainLine(line));
      if (m) {
        start = i;
        inline = m[1].trim();
        break;
      }
    }
    depth = Math.max(0, depth + (stripped.match(/<details\b/gi) ?? []).length - (stripped.match(/<\/details>/gi) ?? []).length);
  }
  if (start < 0)
    return { missing: BUSINESS_FLOW_MISSING, codeNames: [] };
  const section = inline ? [inline] : [];
  fenced = false;
  for (const line of lines.slice(start + 1)) {
    if (/^\s*(```|~~~)/.test(line))
      fenced = !fenced;
    if (!fenced && NEXT_SECTION.test(line.replace(LEADING_EMOJI, "")) && !/^\s*```/.test(line))
      break;
    if (line.trim())
      section.push(line);
  }
  const first = plainLine(section[0] ?? "");
  const noChange = NO_FLOW_CHANGE.exec(first);
  if (noChange) {
    const why = (noChange[1] ?? "").replace(/[.*_]/g, "").trim();
    if (why.split(/\s+/).filter(Boolean).length < 2) {
      return { missing: `"**${BUSINESS_FLOW_HEADING}:** ${noChange[0].slice(0, noChange[0].length - noChange[1].length).replace(/[\s:—–,-]+$/, "")}" needs a reason — write "no change — <why>"`, codeNames: [] };
    }
    return { missing: null, codeNames: [] };
  }
  if (!section.some((l) => /[\p{L}\p{N}]/u.test(l) && !MERMAID_SYNTAX.test(l))) {
    return { missing: BUSINESS_FLOW_MISSING, codeNames: [] };
  }
  const names = [];
  for (const line of section) {
    if (MERMAID_SYNTAX.test(line) || TABLE_SEPARATOR.test(line))
      continue;
    const text2 = line.replace(/^\s*(?:participant|actor)\s+/, "");
    for (const rule of CODE_NAME_RULES) {
      for (const m of text2.matchAll(rule)) {
        if (!names.includes(m[1]))
          names.push(m[1]);
      }
    }
  }
  return { missing: null, codeNames: names.slice(0, 3) };
}
function formatBusinessFlowCodeNames(names) {
  return `business flow names code (${names.map((n) => `\`${n.replace(/`/g, "")}\``).join(", ")}) — ` + "write roles, screens and business objects; keep code names in Changed or the technical part";
}
var UI_PROPOSAL_HEADING = "UI proposal";
var UI_PROPOSAL_MISSING = `reads as a UI change but has no ${UI_PROPOSAL_HEADING} — draw the proposed screen before filing and pass it with ` + `\`--proposal <png>\` (the screen now with \`--screenshot\`), or add one line: "**${UI_PROPOSAL_HEADING}:** none — <why>"`;
var UI_PROPOSAL_LINE = new RegExp(`^${escapeRegExp(UI_PROPOSAL_HEADING)}\\b\\s*(?:[:—–-]\\s*)?(.*)$`, "i");
var UI_PROPOSAL_NONE = /^none(?![\p{L}\p{N}])\s*(?:[:—–,-]\s*)?(.*)$/iu;
function readsAsUiChange(body) {
  const prose = withoutCode(body);
  const weak = new Set([...prose.matchAll(UI_WEAK)].map((m) => m[0].toLowerCase().replace(/s$/, "")));
  return UI_STRONG.test(prose) || weak.size >= 2;
}
function checkUiProposal(body, { hasProposalAttachment = false } = {}) {
  if (hasProposalAttachment || BUG_SHAPE.test(body) || !readsAsUiChange(body))
    return null;
  const lines = withoutCode(body).split(`
`);
  for (let i = 0;i < lines.length; i++) {
    const m = UI_PROPOSAL_LINE.exec(plainLine(lines[i]));
    if (!m)
      continue;
    const none = UI_PROPOSAL_NONE.exec(m[1].trim());
    if (none) {
      const why = (none[1] ?? "").replace(/[.*_]/g, "").trim();
      if (why.split(/\s+/).filter(Boolean).length >= 2)
        return null;
      return `"**${UI_PROPOSAL_HEADING}:** none" needs a reason — write "none — <why>"`;
    }
    for (const next of lines.slice(i + 1)) {
      if (/^\s*#{1,6}\s/.test(next))
        break;
      if (IMAGE_EMBED.test(next))
        return null;
    }
  }
  return UI_PROPOSAL_MISSING;
}
var MAX_VISIBLE_BODY_LINES = 50;
function lintBodyLength(body) {
  const visible = visibleLineCount(body);
  if (visible <= MAX_VISIBLE_BODY_LINES)
    return [];
  return [
    `body has ${visible} visible lines outside <details> (max ${MAX_VISIBLE_BODY_LINES}) — ` + "lead with a short TLDR + key changes, and fold long sections (diagrams, file tables, " + "checklists, review logs) into <details> blocks; keep any 'Deviations from brief' section visible"
  ];
}

// src/commands/issue.ts
init_config();

// src/judge-block.ts
init_shipflow_contract_data();
var JUDGE_OPEN = SHIPFLOW_CONTRACT.markers.judge;
var JUDGE_END = SHIPFLOW_CONTRACT.markers.judgeEnd;
var JUDGE_STATES = ["queued", "working", "review", "waiting", "proceeding", "blocked", "merged"];
function isJudgeState(s) {
  return JUDGE_STATES.includes(s);
}
var STATE_LABEL = {
  queued: { emoji: "⚪", label: "Queued — nothing needed from you" },
  working: { emoji: "\uD83D\uDFE2", label: "Loop working" },
  review: { emoji: "\uD83D\uDD35", label: "PR in review" },
  waiting: { emoji: "⏸", label: "Waiting on you" },
  proceeding: { emoji: "▶", label: "Proceeding — you answered" },
  blocked: { emoji: "\uD83D\uDD34", label: "Blocked externally" },
  merged: { emoji: "✅", label: "Merged" }
};
function judgeCell(s) {
  const prefix = SHIPFLOW_CONTRACT.markers.markerPrefix;
  return s.replace(/\s+/g, " ").trim().split(prefix).join("&lt;" + prefix.slice(1));
}
function judgeProgress(spec) {
  if (spec.progress != null && Number.isFinite(spec.progress))
    return Math.max(0, Math.min(5, Math.floor(spec.progress)));
  if (spec.state === "merged")
    return 5;
  if (spec.pr)
    return /approved/i.test(spec.prStatus ?? "") ? 4 : 3;
  return spec.state === "working" || spec.state === "proceeding" ? 1 : 0;
}
function meter2(n) {
  const k = Math.max(0, Math.min(5, n));
  return "▰".repeat(k) + "▱".repeat(5 - k);
}
function shortTime(iso) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(iso);
  return m ? `${m[1]} ${m[2]}Z` : iso;
}
function countJudgeDecisions(decisions) {
  const ns = new Set;
  for (const d of decisions) {
    const m = /^(\d+):/.exec(d.trim());
    if (m)
      ns.add(m[1]);
  }
  return ns.size;
}
function validateJudgeSpec(spec) {
  const p = [];
  if (spec.state === "waiting" && spec.decisions.length === 0) {
    p.push("state=waiting needs at least one --decide `N: reply → consequence` — the reader must know what to type");
  }
  if (spec.state === "blocked" && !spec.blocker?.trim()) {
    p.push('state=blocked needs a blocker — pass --blocker "<gate> → #<issue>", or park the issue with `issue wait --on` so the chain can be walked');
  }
  if (spec.state === "review" && !spec.pr) {
    p.push("state=review needs --pr <n>");
  }
  spec.decisions.forEach((d, i) => {
    if (!/^\d+:\s+\S/.test(d.trim()))
      p.push(`--decide #${i + 1} must start with \`N: \` (the reply the human types): ${JSON.stringify(d)}`);
    if (!/→/.test(d))
      p.push(`--decide #${i + 1} must state its consequence after \`→\`: ${JSON.stringify(d)}`);
  });
  return p;
}
function renderJudgeBlock(spec) {
  const { emoji, label } = STATE_LABEL[spec.state];
  const head = [`${emoji} **${label}**`];
  const decisionCount = countJudgeDecisions(spec.decisions);
  if (decisionCount)
    head.push(`${decisionCount} decision${decisionCount === 1 ? "" : "s"}`);
  if (spec.unblocks)
    head.push(`unblocks ${spec.unblocks} issue${spec.unblocks === 1 ? "" : "s"}`);
  head.push(`since ${shortTime(spec.since)}`);
  head.push(`checked ${shortTime(spec.checked ?? new Date().toISOString())}`);
  const lines = [`> ${head.join(" · ")}`];
  const state = [];
  const acc = spec.acceptance;
  const useAcceptance = !!acc && acc.total > 0 && spec.progress == null;
  const gauge = useAcceptance ? `${meter2(Math.round(acc.done / acc.total * 5))} ${acc.done}/${acc.total} accepted` : meter2(judgeProgress(spec));
  if (spec.pr)
    state.push(`PR #${spec.pr}${spec.prStatus?.trim() ? ` ${judgeCell(spec.prStatus)}` : ""}`);
  if (spec.blocker?.trim())
    state.push(`blocked: ${judgeCell(spec.blocker)}`);
  lines.push(`> **State** ${gauge}${state.length ? `${useAcceptance ? " · " : " "}${state.join(" · ")}` : ""}`);
  if (spec.decisions.length)
    lines.push(`> **Decide** ${spec.decisions.map((d) => "`" + judgeCell(d).replace(/`/g, "") + "`").join(" · ")}`);
  if (spec.impact?.trim())
    lines.push(`> **Impact** ${judgeCell(spec.impact)}`);
  return `${JUDGE_OPEN} state=${spec.state} since=${spec.since} -->
${lines.join(`
`)}
${JUDGE_END}`;
}
var BLOCK_RE = new RegExp(`${escapeRegExp(JUDGE_OPEN)} state=[^\\n]*-->\\n[\\s\\S]*?${escapeRegExp(JUDGE_END)}\\n*`);
function parseJudgeBlock(body) {
  const m = new RegExp(`${escapeRegExp(JUDGE_OPEN)} state=(\\S+) since=(\\S+) -->`).exec(body);
  if (!m || !isJudgeState(m[1]))
    return null;
  return { state: m[1], since: m[2] };
}
var LEADING_OPEN_RE = new RegExp(`^${escapeRegExp(JUDGE_OPEN)} state=(\\S+) since=(\\S+) -->\\n`);
function stripLeadingJudgeBlock(body) {
  const open = LEADING_OPEN_RE.exec(body);
  if (!open || !isJudgeState(open[1]) || Number.isNaN(Date.parse(open[2])))
    return null;
  const afterOpen = body.slice(open[0].length);
  const end = afterOpen.indexOf(JUDGE_END);
  if (end < 0)
    return null;
  const inner = afterOpen.slice(0, end);
  if (!inner.endsWith(`
`))
    return null;
  const lines = inner.slice(0, -1).split(`
`);
  if (lines.length > 4)
    return null;
  const prefix = SHIPFLOW_CONTRACT.markers.markerPrefix;
  if (lines.some((l) => !l.startsWith("> ") || l.includes("\r") || l.includes(prefix)))
    return null;
  const rest = afterOpen.slice(end + JUDGE_END.length);
  if (rest !== "" && !rest.startsWith(`
`))
    return null;
  return rest.replace(/^\n+/, "");
}
function upsertJudgeBlock(body, block) {
  if (BLOCK_RE.test(body))
    return body.replace(BLOCK_RE, `${block}

`);
  return `${block}

${body.replace(/^\s+/, "")}`;
}
function extractImpact(body) {
  for (const line of visibleLines(body.replace(BLOCK_RE, ""))) {
    const m = /^\*\*Impact\*\*\s+(.+?)\s*$/.exec(line);
    if (m)
      return m[1].trim();
  }
  return;
}
function extractAcceptance(body) {
  let done = 0;
  let total = 0;
  for (const line of visibleLines(body.replace(BLOCK_RE, ""))) {
    if (/^\s*[-*]\s+\[[xX]\]\s/.test(line)) {
      done++;
      total++;
    } else if (/^\s*[-*]\s+\[ \]\s/.test(line))
      total++;
  }
  return { done, total };
}
function linesToAction(body) {
  const lines = body.split(`
`);
  const open = lines.findIndex((l) => l.startsWith(`${JUDGE_OPEN} state=`));
  if (open >= 0) {
    const end = lines.findIndex((l, i) => i > open && l.startsWith(JUDGE_END));
    const decide = lines.findIndex((l, i) => i > open && (end < 0 || i < end) && /^>\s*\*\*Decide\*\*/.test(l));
    return (decide >= 0 ? decide : open + 1) + 1;
  }
  const cue = lines.findIndex((l) => /^>\s*\*\*Decide\*\*/.test(l) || /action needed|remedy:|unblock:/i.test(l));
  return cue >= 0 ? cue + 1 : -1;
}
function isHumanProceeding(labels, body) {
  const loopProceed = SHIPFLOW_CONTRACT.labels.names.loopProceed;
  if (labels.includes(loopProceed))
    return true;
  return parseJudgeBlock(body)?.state === "proceeding";
}
function shouldAddNeedsHuman(opts) {
  if (opts.force || !opts.update)
    return true;
  return !isHumanProceeding(opts.labels, opts.body);
}
function stampJudgeProceeding(body, now = new Date) {
  const iso = now.toISOString();
  const existing = parseJudgeBlock(body);
  const since = existing?.state === "proceeding" ? existing.since : iso;
  const spec = {
    state: "proceeding",
    since,
    checked: iso,
    decisions: [],
    impact: extractImpact(body),
    acceptance: extractAcceptance(body)
  };
  return upsertJudgeBlock(body, renderJudgeBlock(spec));
}
function stampJudgeWaiting(body, now = new Date) {
  const iso = now.toISOString();
  const existing = parseJudgeBlock(body);
  const since = existing?.state === "waiting" ? existing.since : iso;
  const spec = {
    state: "waiting",
    since,
    checked: iso,
    decisions: [],
    impact: extractImpact(body),
    acceptance: extractAcceptance(body)
  };
  return upsertJudgeBlock(body, renderJudgeBlock(spec));
}

// src/issue-order.ts
init_pr_state();
init_shipflow_contract_data();
var NEEDS_HUMAN_LABEL = SHIPFLOW_CONTRACT.labels.names.needsHuman;
var IN_PROGRESS_LABEL = SHIPFLOW_CONTRACT.labels.names.inProgress;
var LOOP_PROCEED_LABEL = SHIPFLOW_CONTRACT.labels.names.loopProceed;
var WAITING_ON_LABEL = SHIPFLOW_CONTRACT.labels.names.waitingOn;
var NEEDS_REPORTER_APPROVAL_LABEL = SHIPFLOW_CONTRACT.labels.names.needsReporterApproval;
var TRUSTED_ISSUE_AUTHOR_ASSOCIATIONS = ["OWNER", "MEMBER", "COLLABORATOR"];
function isOutsideCodeOrg(authorAssociation) {
  return !TRUSTED_ISSUE_AUTHOR_ASSOCIATIONS.includes(String(authorAssociation ?? "").trim().toUpperCase());
}
function isActionableForPickup(issue, filter) {
  if (filter.claimed)
    return false;
  const labels = issue.labels.map((l) => l.name);
  if (labels.includes(NEEDS_HUMAN_LABEL))
    return false;
  if (labels.includes(IN_PROGRESS_LABEL))
    return false;
  if (labels.includes(WAITING_ON_LABEL))
    return false;
  if (filter.intakeMode !== "off" && labels.includes(NEEDS_REPORTER_APPROVAL_LABEL))
    return false;
  if (filter.label) {
    const wantedLabel = filter.label.trim().toLowerCase();
    if (!labels.some((name) => name.trim().toLowerCase() === wantedLabel))
      return false;
  }
  if (filter.assignee) {
    const wanted = filter.assignee.trim().toLowerCase();
    if (!issue.assignees.some((a) => String(a.login ?? "").trim().toLowerCase() === wanted))
      return false;
  }
  if (filter.sliceMergedParents && isSliceMergedParked(issue, filter.sliceMergedParents, filter.openIssues ?? [], filter)) {
    return false;
  }
  return true;
}
function parseDependencyRef(ref, defaultRepo) {
  const r = ref.trim();
  const url = r.match(/github\.com\/([^/\s]+\/[^/\s]+)\/(?:issues|pull)\/(\d+)/);
  if (url)
    return { repo: url[1], number: parseInt(url[2], 10) };
  const qualified = r.match(/^([\w.-]+\/[\w.-]+)#(\d+)$/);
  if (qualified)
    return { repo: qualified[1], number: parseInt(qualified[2], 10) };
  const bare = r.match(/^#?(\d+)$/);
  if (bare)
    return { repo: defaultRepo, number: parseInt(bare[1], 10) };
  return null;
}
function formatWaitingOnMarker(dep) {
  return `<!-- shipflow:waiting-on ${dep.repo}#${dep.number} -->`;
}
function extractWaitingOnDep(comments) {
  for (let i = comments.length - 1;i >= 0; i--) {
    const c = comments[i];
    if (!c.viewerDidAuthor)
      continue;
    const m = c.body.match(/<!--\s*shipflow:waiting-on\s+([\w.-]+\/[\w.-]+)#(\d+)\s*-->/);
    if (m)
      return { repo: m[1], number: parseInt(m[2], 10) };
  }
  return null;
}
var INTAKE_GATE_MARKER = "<!-- shipflow:intake-gated -->";
function hasIntakeGateMarker(comments) {
  return comments.some((c) => c.viewerDidAuthor && /<!--\s*shipflow:intake-gated\s*-->/.test(c.body));
}
function classifyIntakeApproval(removals, bodyEdits, renamedAt, opts) {
  let approvedAt = null;
  for (const r of removals) {
    if (!r.actorKnown)
      continue;
    if (r.actorIsBot === true && !opts?.hasIntakeAudit)
      continue;
    const t = Date.parse(r.createdAt ?? "");
    if (Number.isNaN(t))
      continue;
    if (approvedAt === null || t > approvedAt)
      approvedAt = t;
  }
  if (approvedAt === null)
    return "unapproved";
  for (const raw of renamedAt) {
    const changed2 = Date.parse((raw ?? "").trim());
    if (Number.isNaN(changed2) || changed2 > approvedAt)
      return "stale";
  }
  if (bodyEdits != null && typeof bodyEdits === "object")
    return bodyRevisionsVerdict(bodyEdits, approvedAt);
  const body = (bodyEdits ?? "").trim();
  if (body === "")
    return "approved";
  const changed = Date.parse(body);
  return Number.isNaN(changed) || changed > approvedAt ? "stale" : "approved";
}
function bodyRevisionsVerdict(history, approvedAt) {
  const revs = history.revisions;
  if (revs.length === 0)
    return "approved";
  let approvedIdx = -1;
  let prev = -Infinity;
  for (let k = 0;k < revs.length; k++) {
    const t = Date.parse((revs[k].editedAt ?? "").trim());
    if (Number.isNaN(t))
      throw new Error(`edit history unverifiable: revision ${k + 1} has no placeable time`);
    if (t < prev)
      throw new Error("edit history unverifiable: revisions out of order");
    prev = t;
    if (t < approvedAt)
      approvedIdx = k;
  }
  const later = revs.slice(approvedIdx + 1);
  if (later.length === 0)
    return "approved";
  if (approvedIdx < 0)
    throw new Error("edit history incomplete: no revision before the approval");
  if (revs.some((r) => typeof r.body !== "string" || r.body === "")) {
    throw new Error("edit history unverifiable: a revision is deleted, empty or unreadable");
  }
  const viewer = (history.viewerLogin ?? "").trim().toLowerCase();
  if (viewer === "")
    throw new Error("edit history unverifiable: the CLI's own login is unknown");
  const approved = revs[approvedIdx].body;
  const want = (stripLeadingJudgeBlock(approved) ?? approved).replace(/^\s+/, "");
  for (const r of later) {
    if ((r.editor ?? "").trim().toLowerCase() !== viewer)
      return "stale";
    const rest = stripLeadingJudgeBlock(r.body);
    if (rest === null || rest.replace(/^\s+/, "") !== want)
      return "stale";
  }
  return "approved";
}
function decideIntakeGate(issue, ctx) {
  if (ctx.intakeMode === "off")
    return "none";
  if (issue.labels.some((l) => l.name === NEEDS_REPORTER_APPROVAL_LABEL)) {
    if (issue.associationLookupFailed)
      return "none";
    if (!isOutsideCodeOrg(issue.authorAssociation))
      return "heal";
    return "none";
  }
  if (!isOutsideCodeOrg(issue.authorAssociation))
    return "none";
  if (ctx.armedBefore === null)
    return "check-marker";
  if (ctx.armedBefore) {
    if (ctx.approval == null)
      return "check-approval";
    if (ctx.approval === "approved")
      return "none";
    if (ctx.approval === "unapproved")
      return "gate-unapproved";
  }
  if (ctx.armedBefore === false && ctx.reporterTrusted === true)
    return "none";
  if (issue.associationLookupFailed)
    return "gate-this-pass";
  return "arm";
}
var INTAKE_HEAL_AUDIT_BY = "lookup-id";
function renderIntakeHealAudit(authorAssociation) {
  const assoc = String(authorAssociation ?? "").trim().toUpperCase() || "unknown";
  return [
    `✅ **\`${NEEDS_REPORTER_APPROVAL_LABEL}\` cleared** — a later author-association lookup succeeded as trusted.`,
    "",
    "| Field | Value |",
    "| --- | --- |",
    "| Cleared by | association lookup |",
    `| Read as | \`${assoc}\` |`,
    "",
    "Re-apply the label to gate this issue again.",
    "",
    `${SHIPFLOW_CONTRACT.markers.intakeGateCleared} by=${INTAKE_HEAL_AUDIT_BY} -->`
  ].join(`
`);
}
var INTAKE_CLEAR_AUDIT_READ_AS = "intake clear";
function renderIntakeClearAudit(login) {
  const who = login.trim();
  if (!who)
    throw new Error("intake clear: refusing an unattributed audit (empty login)");
  return [
    `✅ **\`${NEEDS_REPORTER_APPROVAL_LABEL}\` cleared** — maintainer un-arm via \`${INTAKE_CLEAR_AUDIT_READ_AS}\`.`,
    "",
    "| Field | Value |",
    "| --- | --- |",
    `| Cleared by | @${who} |`,
    `| Read as | \`${INTAKE_CLEAR_AUDIT_READ_AS}\` |`,
    "",
    "Re-apply the label to gate this issue again.",
    "",
    `${SHIPFLOW_CONTRACT.markers.intakeGateCleared} by=${who} -->`
  ].join(`
`);
}
function isStaleInProgress(issue, claimed, openPRIssues) {
  if (!issue.labels.some((l) => l.name === IN_PROGRESS_LABEL))
    return false;
  return !claimed.has(issue.number) && !openPRIssues.has(issue.number);
}
function isSliceMergedParked(issue, mergedPartOfParents, openIssues, filter) {
  if (!mergedPartOfParents.has(issue.number))
    return false;
  const children = openIssues.filter((c) => c.number !== issue.number && citesPartOf(c, issue.number));
  return children.every((child) => !isActionableForPickup(child, {
    claimed: filter.claimedNumbers?.has(child.number) ?? false,
    label: filter.label,
    assignee: filter.assignee,
    intakeMode: filter.intakeMode
  }));
}
function citesPartOf(issue, parent) {
  return partOfIssueNumbers(issue.title).includes(parent) || partOfIssueNumbers(issue.body).includes(parent);
}
var PRIORITY_RANK = { critical: 4, high: 3, medium: 2, low: 1 };
var SEVERITY_RANK2 = {
  blocking: 4,
  major: 3,
  minor: 2,
  cosmetic: 1,
  critical: 4,
  high: 3,
  medium: 2,
  low: 1
};
function labelRank(labels, prefix, ranks) {
  let best = 0;
  for (const l of labels) {
    const name = l.name.toLowerCase();
    if (name.startsWith(prefix))
      best = Math.max(best, ranks[name.slice(prefix.length)] ?? 0);
  }
  return best;
}
function sortIssuesForPickup(issues) {
  return [...issues].sort((a, b) => {
    const byPriority = labelRank(b.labels, "priority:", PRIORITY_RANK) - labelRank(a.labels, "priority:", PRIORITY_RANK);
    if (byPriority !== 0)
      return byPriority;
    const bySeverity = labelRank(b.labels, "severity:", SEVERITY_RANK2) - labelRank(a.labels, "severity:", SEVERITY_RANK2);
    if (bySeverity !== 0)
      return bySeverity;
    return (b.createdAt ?? "").localeCompare(a.createdAt ?? "");
  });
}

// src/commands/issue.ts
init_shipflow_contract_data();

// src/evidence.ts
init_client();
var IMAGE_EXTS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp"];
function isImagePath(p) {
  const lower = p.toLowerCase();
  return IMAGE_EXTS.some((e) => lower.endsWith(e));
}
var EXIT_EVIDENCE_THREAD_FAILED = 11;
function evidenceThreadVerdict(status, threadNotified, threadError) {
  const effective = status ?? (threadNotified ? "delivered" : "no-reporter-thread");
  const reason = threadError || "no reason reported by the server";
  switch (effective) {
    case "failed":
      return threadNotified ? {
        exitCode: EXIT_EVIDENCE_THREAD_FAILED,
        note: `⚠️  reporter thread delivery INCOMPLETE — some artifacts landed, at least one did not; re-send ONLY the missing ones: ${reason}`,
        isError: true,
        partial: true
      } : {
        exitCode: EXIT_EVIDENCE_THREAD_FAILED,
        note: `❌ reporter thread delivery FAILED — the reporter was NOT notified: ${reason}`,
        isError: true,
        partial: false
      };
    case "delivered":
      return { exitCode: 0, note: "\uD83D\uDCAC reporter thread notified.", isError: false, partial: false };
    default:
      return {
        exitCode: 0,
        note: "ℹ️  no chat reporter thread for this issue — nothing to notify (normal for a GitHub-filed issue, or a chat-origin issue with no uploader configured; not a failure).",
        isError: false,
        partial: false
      };
  }
}
function evidenceCommentVerdict(status, githubCommented, prCommented = false, commentError) {
  const effective = status ?? (githubCommented || prCommented ? "delivered" : "skipped");
  const reason = commentError || "no reason reported by the server";
  switch (effective) {
    case "failed":
      return {
        exitCode: EXIT_EVIDENCE_THREAD_FAILED,
        note: `❌ GitHub comment FAILED — evidence did not land on GitHub: ${reason}`,
        isError: true
      };
    case "delivered":
      return { exitCode: 0, note: "\uD83D\uDCDD GitHub comment posted.", isError: false };
    default:
      return {
        exitCode: 0,
        note: "ℹ️  GitHub comment skipped — no commenter or hollow body (not a failure).",
        isError: false
      };
  }
}
var EVIDENCE_ACCESS_ERROR_CODES = ["GITHUB_REPO_UNREACHABLE", "GITHUB_INSTALLATION_AUTH"];
function evidenceApiErrorVerdict(err) {
  if (!(err instanceof ApiError))
    return null;
  const code = err.code;
  if (!code || !EVIDENCE_ACCESS_ERROR_CODES.includes(code))
    return null;
  return {
    exitCode: EXIT_EVIDENCE_THREAD_FAILED,
    note: `❌ evidence NOT delivered — GitHub access failed (${code}): ${err.message}`,
    isError: true,
    code,
    error: err.message
  };
}
function validateEvidenceSelection(before, after, misc, labels = [], beforeCaptions = [], afterCaptions = [], imageCaptions = [], actual = [], actualCaptions = []) {
  const hasBefore = before.length > 0;
  const hasAfter = after.length > 0;
  const hasActual = actual.length > 0;
  if (hasActual && (hasBefore || hasAfter)) {
    return "--actual is for a bug with no fix yet — it can't be combined with --before/--after. Once a fix exists, attach the pair instead.";
  }
  if (hasActual) {
    const nonImage = actual.filter((p) => !isImagePath(p));
    if (nonImage.length) {
      return `--actual takes screenshot(s) of the broken state — ${nonImage.join(", ")} is not an image. Attach video/other media with --file.`;
    }
  }
  if (hasBefore !== hasAfter) {
    return "Provide BOTH --before and --after: a screenshot before the fix and one after, so the fix's effect is visible.";
  }
  if (hasBefore && before.length !== after.length) {
    return `--before (${before.length}) and --after (${after.length}) counts must match — before[i] pairs with after[i]; attach one pair per changed surface.`;
  }
  if (labels.length > 0 && !hasBefore) {
    return "--label names a --before/--after pair — there are no pairs to label.";
  }
  if (labels.length > before.length) {
    return `${labels.length} --label(s) for ${before.length} pair(s) — labels name pairs by position, so pass at most one per --before/--after pair.`;
  }
  if (beforeCaptions.length > before.length) {
    return `${beforeCaptions.length} --before-caption(s) for ${before.length} --before shot(s) — captions describe shots by position, at most one per screenshot.`;
  }
  if (afterCaptions.length > after.length) {
    return `${afterCaptions.length} --after-caption(s) for ${after.length} --after shot(s) — captions describe shots by position, at most one per screenshot.`;
  }
  if (actualCaptions.length > actual.length) {
    return `${actualCaptions.length} --actual-caption(s) for ${actual.length} --actual shot(s) — captions describe shots by position, at most one per screenshot.`;
  }
  if (imageCaptions.length > misc.length) {
    return `${imageCaptions.length} --image-caption(s) for ${misc.length} supplementary file(s) — captions describe files by position, at most one per --image/--file.`;
  }
  if (!hasBefore && !hasAfter && !hasActual) {
    if (misc.some(isImagePath)) {
      return "Screenshot evidence must show the fix — pass --before <img> and --after <img>, or --actual <img> for a bug with no fix yet. (--file is for a recording or a test-runner summary, not screenshots.)";
    }
    if (misc.length === 0) {
      return "Nothing to attach. Provide --before and --after screenshots, or --actual for a bug report (and optionally --file for a screen recording).";
    }
  }
  return null;
}
var VIDEO_EXTS = [".mp4", ".mov", ".webm"];
var MAX_SCREENSHOT_BYTES = 8 << 20;
var MAX_EVIDENCE_FILES_PER_UPLOAD = 4;
var MAX_EVIDENCE_BYTES_PER_UPLOAD = 32 << 20;
function isVideoPath(p) {
  const lower = p.toLowerCase();
  return VIDEO_EXTS.some((e) => lower.endsWith(e));
}
function validateScreenshotSelection(paths, captions) {
  if (paths.length === 0 && captions.length > 0) {
    return "--screenshot-caption without --screenshot — captions describe screenshots by position.";
  }
  for (const p of paths) {
    if (!isImagePath(p) && !isVideoPath(p)) {
      return `${p}: not a recognized screenshot/recording type (${[...IMAGE_EXTS, ...VIDEO_EXTS].join(" ")}).`;
    }
  }
  if (captions.length > paths.length) {
    return `${captions.length} --screenshot-caption(s) for ${paths.length} --screenshot(s) — captions describe shots by position, at most one per screenshot.`;
  }
  return null;
}
function screenshotCaptionText(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\r?\n/g, " ");
}
function markdownLinkText(s) {
  return s.replace(/([\[\]`\\])/g, "\\$1");
}
function renderScreenshotsSection(shots, width = 480) {
  if (shots.length === 0)
    return "";
  const parts = ["## Screenshots"];
  for (const s of shots) {
    const embed = isVideoPath(s.filename) ? `<video src="${s.url}" controls width="${width}"></video>

[▶ ${markdownLinkText(s.filename)}](${s.url})` : `<img src="${s.url}" alt="${screenshotCaptionText(s.filename)}" width="${width}">`;
    const caption = s.caption?.trim() ? `
<br><sub>${screenshotCaptionText(s.caption.trim())}</sub>` : "";
    parts.push(`${embed}${caption}`);
  }
  return parts.join(`

`);
}
function validateProposalSelection(paths, captions) {
  if (paths.length === 0 && captions.length > 0) {
    return "--proposal-caption without --proposal — captions describe proposal images by position.";
  }
  for (const p of paths) {
    if (!isImagePath(p)) {
      return `${p}: a UI proposal is an image (${IMAGE_EXTS.join(" ")}); GitHub strips video, so record motion as a GIF.`;
    }
  }
  if (captions.length > paths.length) {
    return `${captions.length} --proposal-caption(s) for ${paths.length} --proposal(s) — captions describe proposal images by position, at most one per image.`;
  }
  return null;
}
var UI_PROPOSAL_NOTE = "**For visualization and reference only — not a requirement.** The issue text and its checklist say what to build; " + "this drawing only helps picture it. Nothing here is built yet.";
var PROPOSAL_IMAGE_WIDTH = 720;
function renderProposalSection(shots) {
  if (shots.length === 0)
    return "";
  const parts = [`## ${UI_PROPOSAL_HEADING}`, UI_PROPOSAL_NOTE];
  for (const s of shots) {
    const caption = s.caption?.trim() ? `
<br><sub>${screenshotCaptionText(s.caption.trim())}</sub>` : "";
    parts.push(`<img src="${s.url}" alt="${screenshotCaptionText(s.caption?.trim() || s.filename)}" width="${PROPOSAL_IMAGE_WIDTH}">${caption}`);
  }
  return parts.join(`

`);
}
var MEDIA_PLACEHOLDER = "<!-- media -->";
function placeMediaSections(body, sections) {
  const lines = body.split(`
`);
  const at = lines.findIndex((l) => l.trim() === MEDIA_PLACEHOLDER);
  if (at < 0) {
    if (!sections)
      return body;
    return body.trimEnd() ? `${body.trimEnd()}

${sections}` : sections;
  }
  return lines.map((l, i) => i === at ? sections : l).filter((l, i) => i === at || l.trim() !== MEDIA_PLACEHOLDER).join(`
`);
}
function packMediaBatches(files) {
  const batches = [];
  let batch = [];
  let bytes = 0;
  for (const f of files) {
    if (batch.length > 0 && (batch.length + 1 > MAX_EVIDENCE_FILES_PER_UPLOAD || bytes + f.data.byteLength > MAX_EVIDENCE_BYTES_PER_UPLOAD)) {
      batches.push(batch);
      batch = [];
      bytes = 0;
    }
    batch.push(f);
    bytes += f.data.byteLength;
  }
  if (batch.length > 0)
    batches.push(batch);
  return batches;
}
function evidenceNeedsMediaStaging(fileCount, totalBytes) {
  if (fileCount > MAX_EVIDENCE_FILES_PER_UPLOAD) {
    return { reason: "file-count", fileCount, totalBytes };
  }
  if (totalBytes > MAX_EVIDENCE_BYTES_PER_UPLOAD) {
    return { reason: "byte-budget", fileCount, totalBytes };
  }
  return null;
}
function evidenceUploadLimitMessage(kind, detail) {
  if (kind === "file-count") {
    return `at most ${MAX_EVIDENCE_FILES_PER_UPLOAD} files per upload` + (detail ? ` (${detail})` : "") + ` — split this call into smaller batches (the CLI does this automatically for issue evidence), or attach fewer files. Never host the shots on a git branch or third-party image host.`;
  }
  if (kind === "byte-budget") {
    return `at most ${MAX_EVIDENCE_BYTES_PER_UPLOAD} bytes per upload` + (detail ? ` (${detail})` : "") + ` — split this call into smaller batches, or shrink the files. Never host the shots on a git branch or third-party image host.`;
  }
  return `each file must be at most ${MAX_SCREENSHOT_BYTES} bytes` + (detail ? ` (${detail})` : "") + ` — shrink or split the file. Never host the shots on a git branch or third-party image host.`;
}
function evidenceLimitRefusalMessage(err) {
  if (!(err instanceof ApiError))
    return null;
  const msg = (err.message || "").toLowerCase();
  const body = (err.body || "").toLowerCase();
  const blob = msg + " " + body;
  if (blob.includes("at most") && blob.includes("files per upload")) {
    return evidenceUploadLimitMessage("file-count", envelopeHint(err));
  }
  if (blob.includes("exceeds 8mb") || blob.includes("too large") || blob.includes("8mb")) {
    return evidenceUploadLimitMessage("file-bytes", envelopeHint(err));
  }
  if (blob.includes("multipart") && (blob.includes("large") || blob.includes("32"))) {
    return evidenceUploadLimitMessage("byte-budget", envelopeHint(err));
  }
  return null;
}
function envelopeHint(err) {
  const m = err.message.replace(/^API error \d+:\s*/i, "").trim();
  return m || undefined;
}

// src/commands/issue.ts
init_prompts();

// src/judge-chain.ts
function nextHop(issue, repo) {
  const dep = extractWaitingOnDep(issue.comments);
  if (!dep)
    return null;
  if (dep.repo !== repo)
    return { crossRepo: `${dep.repo}#${dep.number}` };
  return { number: dep.number };
}
function rootVerdict(issue) {
  if (issue.state === "closed")
    return "closed — loop should re-admit";
  const labels = new Set(issue.labels);
  if (labels.has(NEEDS_HUMAN_LABEL))
    return "waits on you";
  if (labels.has(NEEDS_REPORTER_APPROVAL_LABEL))
    return "reporter approval";
  if (labels.has(IN_PROGRESS_LABEL))
    return "loop working";
  return "queued";
}
function walkWaitingChain(start, repo, fetch2, maxDepth = 4) {
  const hops = [start];
  const seen = new Set([start]);
  let cur = fetch2(start);
  if (!cur)
    return { hops, root: "unknown", rootIssue: null };
  for (let depth = 0;depth < maxDepth; depth++) {
    const next = nextHop(cur, repo);
    if (next === null)
      return { hops, root: rootVerdict(cur), rootIssue: cur };
    if ("crossRepo" in next)
      return { hops, root: "cross-repo", rootIssue: cur, crossRepo: next.crossRepo };
    if (seen.has(next.number)) {
      hops.push(next.number);
      return { hops, root: "cycle", rootIssue: null };
    }
    seen.add(next.number);
    hops.push(next.number);
    const n = fetch2(next.number);
    if (!n)
      return { hops, root: "unknown", rootIssue: null };
    cur = n;
  }
  return { hops, root: rootVerdict(cur), rootIssue: cur };
}
function firstDecideReply(body) {
  if (!body)
    return;
  const lines = body.split(`
`);
  const open = lines.findIndex((l) => l.startsWith(`${JUDGE_OPEN} state=`));
  if (open < 0)
    return;
  const end = lines.findIndex((l, i) => i > open && l.startsWith(JUDGE_END));
  const decide = lines.find((l, i) => i > open && (end < 0 || i < end) && /^>\s*\*\*Decide\*\*/.test(l));
  const m = decide ? /`([^`]+)`/.exec(decide) : null;
  return m ? m[1].trim() : undefined;
}
function renderChain(chain, hint) {
  const parts = chain.hops.map((n) => `#${n}`);
  if (chain.crossRepo)
    parts.push(chain.crossRepo);
  let tail = chain.root;
  if (chain.root === "cross-repo")
    tail = "another repo — not tracked here";
  if (hint && (chain.root === "waits on you" || chain.root === "reporter approval"))
    tail += ` (${hint})`;
  return `${parts.join(" → ")} → ${tail}`;
}
function fanOut(root, repo, waiting, rootIssue, maxDepth = 4) {
  const byNumber = new Map(waiting.map((i) => [i.number, i]));
  if (rootIssue)
    byNumber.set(root, rootIssue);
  const fetch2 = (n) => byNumber.get(n) ?? null;
  let count = 0;
  for (const issue of waiting) {
    if (issue.number === root)
      continue;
    const chain = walkWaitingChain(issue.number, repo, fetch2, maxDepth);
    if (chain.hops.slice(1).includes(root))
      count++;
  }
  return count;
}

// src/intake-note.ts
init_shipflow_contract_data();
var INTAKE_MARKER = SHIPFLOW_CONTRACT.markers.intake;
var LOOP_MARKER = SHIPFLOW_CONTRACT.markers.loop;
function findLatestIntakeComment(comments) {
  for (let i = comments.length - 1;i >= 0; i--) {
    const c = comments[i];
    if (c.viewerDidAuthor === false)
      continue;
    if (c.body.split(/\r?\n/).some((l) => l.trim() === INTAKE_MARKER))
      return c;
  }
  return null;
}
function stripLoopMarkers(body) {
  return body.split(`
`).filter((l) => {
    const t = l.trim();
    return t !== INTAKE_MARKER && t !== LOOP_MARKER;
  }).join(`
`).trim();
}
function renderIntakeBody(brief, previous) {
  const head = brief.trim();
  const parts = [head];
  const prev = previous ? stripLoopMarkers(previous) : "";
  if (prev) {
    parts.push(`<details>
<summary>History — superseded ${new Date().toISOString().slice(0, 10)}</summary>

${prev}

</details>`);
  }
  return `${parts.join(`

`)}

${INTAKE_MARKER}
${LOOP_MARKER}`;
}

// src/commands/issue.ts
init_helpers();
async function loadTriage(ctx, repo, number) {
  try {
    return {
      triage: await ctx.client.getTriage(ctx.creds.org, ctx.project.projectId, repo, number),
      unavailable: false
    };
  } catch (e) {
    console.warn(triageUnavailableWarning(flattenCause(e)));
    return { triage: null, unavailable: true };
  }
}
var EXIT_DUPLICATE_ISSUE = 12;
var ISSUE_LINT_MODES = ["warn", "strict"];
var EXIT_ISSUE_NO_VISUAL = 2;
function issueStrictRefusal({ gap, flowMissing, uiProposalMissing = null }, strict) {
  if (!strict || !gap && !flowMissing && !uiProposalMissing)
    return null;
  const out = ["⛔ issue NOT created. Fix the body, then run the same command again:"];
  if (flowMissing)
    out.push(`   • ${flowMissing}`);
  if (uiProposalMissing)
    out.push(`   • ${uiProposalMissing}`);
  if (gap) {
    out.push(`   • no table, diagram or image in ${gap.words} visible words. Add one (first that fits):`);
    out.push(...gap.suggestions.map((s) => `     - ${s}`));
  }
  out.push("   Shapes: skills/shipflow/references/message-style.md § Business flow, and § Issue-body ladder element 3 (Picture) with its UI proposal rule.");
  return out.join(`
`);
}
function duplicatePreflight(repo, title, opts) {
  let open;
  try {
    open = ghIssueList(repo, "open", DUPLICATE_SCAN_LIMIT);
  } catch (e) {
    console.warn(`⚠️  duplicate pre-flight SKIPPED — could not list open issues in ${repo}: ${e.message}`);
    console.warn("⚠️  Filing anyway (a GitHub outage must not block a bug report) — check for a duplicate by hand.");
    return [];
  }
  if (open.length >= DUPLICATE_SCAN_LIMIT) {
    console.warn(`⚠️  duplicate pre-flight window is FULL (${open.length} open issues) — anything older than the newest ${DUPLICATE_SCAN_LIMIT} was NOT scanned; check by hand.`);
  }
  const candidates = findDuplicateCandidates(title, open);
  if (candidates.length === 0)
    return [];
  const lines = candidates.map((c) => `#${c.number} — "${c.title}" (${c.score.toFixed(2)})`);
  if (opts.allowDuplicate) {
    console.warn(`⚠️  --allow-duplicate: filing anyway despite ${candidates.length} near-duplicate(s) at ≥${DUPLICATE_THRESHOLD}:`);
    for (const l of lines)
      console.warn(`   ${l}`);
    return candidates;
  }
  if (opts.json || opts.yaml) {
    emit(opts, { blocked: true, reason: "duplicate", candidates, threshold: DUPLICATE_THRESHOLD }, () => {});
  } else {
    console.error(`⛔ Not filed — ${candidates.length} open issue(s) already look like this:`);
    for (const l of lines)
      console.error(`   ${l}`);
    console.error("");
    console.error("Comment on the existing issue instead, or re-run with --allow-duplicate if it is genuinely a different bug.");
  }
  process.exit(EXIT_DUPLICATE_ISSUE);
}
function createIssueGuarded(args, opts, { skipPreflight = false, skipEmit = false } = {}) {
  const { repo, title, body, labels, assigneesAuto = false, lint = [] } = args;
  const requested = args.assignees ?? [];
  if (!skipPreflight)
    duplicatePreflight(repo, title, opts);
  for (const l of labels)
    ghEnsureLabel(repo, l);
  const created = ghIssueCreate(repo, title, body, labels);
  const assignees = attachAssignees(repo, created, requested, assigneesAuto);
  if (!skipEmit) {
    emit(opts, { number: created.number, url: created.url, labels, assignees, lint }, () => console.log(assignees.length > 0 ? `${created.url} — assigned to ${assignees.map((a) => `@${a}`).join(", ")}` : created.url));
  }
  return { number: created.number, url: created.url, labels, assignees, lint };
}
function attachAssignees(repo, created, requested, auto) {
  if (requested.length === 0)
    return [];
  try {
    ghIssueAddAssignees(repo, created.number, requested);
  } catch (e) {
    return assignmentFailed(repo, created, requested, [], auto, firstLine(ghFailureText(e)) || "gh exited non-zero with no stderr");
  }
  let actual;
  try {
    actual = ghIssueAssignees(repo, created.number);
  } catch (e) {
    console.warn(`⚠️  assignment NOT VERIFIED for ${created.url} (gh issue view failed: ${firstLine(ghFailureText(e)) || "no stderr"}) — reporting ${requested.map((a) => `@${a}`).join(", ")} as requested; confirm on the issue if pickup matters.`);
    return requested;
  }
  const lower = new Set(actual.map((a) => a.toLowerCase()));
  const missing = requested.filter((a) => !lower.has(a.toLowerCase()));
  if (missing.length === 0)
    return actual;
  return assignmentFailed(repo, created, requested, actual, auto, `gh exited 0 but GitHub did not attach ${missing.map((a) => `@${a}`).join(", ")} (a login with no push access on ${repo} is dropped silently)`);
}
function assignmentFailed(repo, created, requested, actual, auto, reason) {
  const repair = `gh issue edit ${created.number} --repo ${repo} ${requested.map((a) => `--add-assignee ${a}`).join(" ")}`;
  if (!auto) {
    throw new Error(`Issue #${created.number} WAS created (${created.url}) but assigning ${requested.map((a) => `@${a}`).join(", ")} failed: ${reason}. The issue is filed${actual.length > 0 ? ` and assigned to ${actual.map((a) => `@${a}`).join(", ")}` : " and UNASSIGNED"} — do NOT re-file it; assign by hand: ${repair}`);
  }
  console.warn(`⚠️  auto-assign REJECTED by gh (${reason}) — ${created.url} is filed${actual.length > 0 ? ` but only assigned to ${actual.map((a) => `@${a}`).join(", ")}` : " UNASSIGNED"}; under pickup-scope=assigned this issue is invisible to \`issue next\` until someone assigns it.`);
  return actual;
}
function firstLine(msg) {
  return (msg.trim().split(`
`)[0] ?? "").trim();
}
function ghFailureText(e) {
  const err = e;
  return err.stderr != null ? String(err.stderr).trim() : "";
}
function resolveCreateAssignees(explicit, noAssign = false) {
  const hasExplicit = explicit !== undefined && explicit.length > 0;
  if (noAssign) {
    if (hasExplicit) {
      throw new UsageError("issue create: --no-assign and --assignee are mutually exclusive — pass one or the other.");
    }
    return { assignees: [], auto: false };
  }
  if (hasExplicit) {
    return { assignees: explicit.map((a) => a === "@me" ? resolveMeLogin("issue create --assignee @me") : a), auto: false };
  }
  if (resolvePickupScope() !== "assigned")
    return { assignees: [], auto: true };
  const me = ghCurrentLogin();
  if (!me) {
    console.warn("⚠️  auto-assign skipped: gh login unresolved (`gh api user` failed — auth/network?) — filing UNASSIGNED; under pickup-scope=assigned this issue is invisible to `issue next` until someone assigns it (check `gh auth status`).");
    return { assignees: [], auto: true };
  }
  return { assignees: [me], auto: true };
}
function renderReadmitBody(dep) {
  const parts = [
    `✅ Dependency ${dep.repo}#${dep.number} closed — re-admitted to the loop queue.`,
    "",
    SHIPFLOW_CONTRACT.markers.loop
  ];
  return parts.join(`
`);
}
function reportClaimReflection(repo, number, warnings) {
  for (const w of warnings) {
    console.error(`⚠️ #${number} claimed, but GitHub ${w.step} reflection failed (${w.kind}): ${w.message}`);
  }
  if (!warnings.some((w) => w.kind === "repo_unreachable"))
    return;
  try {
    ghEnsureLabel(repo, IN_PROGRESS_LABEL);
    ghIssueAddLabels(repo, number, [IN_PROGRESS_LABEL]);
    console.error(`↻ #${number}: re-applied "${IN_PROGRESS_LABEL}" via gh`);
  } catch (e) {
    console.error(`⚠️ #${number}: gh could not re-apply "${IN_PROGRESS_LABEL}" either: ${e.message}`);
  }
}
var ROUTE_OUTCOME_TEXT = {
  assigned: "assigned",
  "no-fit": "no clear owner — left unassigned",
  "no-candidates": "no collaborators or feature-map contributors to pick from",
  "auto-assign-off": "Issue Triage auto_assign is off for this project",
  "no-ai": "server has no AI backend",
  closed: "not open",
  "repo-inactive": "repo inactive in ShipFlow — no GitHub writes",
  "repo-unreachable": "GitHub App cannot reach this repo (404) — skipped",
  "already-assigned": "already assigned",
  error: "route call failed"
};
function routeLine(r) {
  const mark = r.outcome === "assigned" ? "✓" : r.outcome === "error" ? "✗" : "–";
  const title = r.title ? ` ${r.title}` : "";
  const who = r.assignee ? ` → @${r.assignee}` : "";
  const why = r.outcome === "error" && r.error ? `: ${r.error}` : "";
  return `${mark} #${r.number}${title}${who} — ${ROUTE_OUTCOME_TEXT[r.outcome]}${why}`;
}
function registerIssueCommand(program2) {
  const issue = program2.command("issue").description("Issue actions");
  issue.command("create").description("Open a new issue (and signal ShipFlow)").option("--repo <fullname>", "Override target repo").option("--title <title>", "Issue title").option("--body <body>", "Issue body (- for stdin)").option("--label <name...>", "Label(s) to apply (created if missing) — e.g. bug auto-qa").option("--assignee <login...>", "Assignee(s) for the new issue (@me = the gh login). Default under pickup-scope=assigned: the current login — assignment is the queueing gesture (#600), so an unassigned filing is invisible to `issue next`").option("--no-assign", "File UNASSIGNED, overriding the pickup-scope=assigned auto-assign default — the per-invocation opt-out for a human filing a backlog item that the loop should NOT pick up. Mutually exclusive with --assignee").option("--screenshot <path...>", "Screenshot/recording file(s) documenting the problem — hosted and embedded in the issue body (issue #457)").option("--screenshot-caption <text...>", "Caption for each --screenshot, by position — says what THAT shot shows").option("--proposal <path...>", `UI proposal: image(s) of the proposed screen, drawn before filing, for visualization and reference only (not a requirement) — hosted and embedded under \`## UI proposal\` (issue #1496), with the --screenshot shots, on the body line \`${MEDIA_PLACEHOLDER}\` or else at the end. Required by --lint=strict when the body reads as a UI change`).option("--proposal-caption <text...>", "Caption for each --proposal image, by position — says what THAT mockup shows").option("--allow-duplicate", `File even when an open issue looks like a near-duplicate (title similarity ≥${DUPLICATE_THRESHOLD}). Without it, a match creates nothing and exits ${EXIT_DUPLICATE_ISSUE}, listing the matches`).option("--claim", "Immediately acquire an exclusive claim on the newly created issue for this agent and record it on the current branch (prevents /shipflow-loop from racing a local fix, issue #1499)").option("--agent <name>", "Agent label recorded on the claim when --claim is set (default: $SHIPFLOW_AGENT or hostname)").option("--ttl <minutes>", "Claim lifetime in minutes when --claim is set (default 120)").addOption(new Option("--lint <mode>", `Body checks on --body: warn (print \uD83D\uDCA1 lines, file the issue) or strict (exit ${EXIT_ISSUE_NO_VISUAL}, nothing filed) when the body has no **Business flow** section (issue #1493), runs over ${MIN_WORDS_FOR_VISUAL} visible words with no table, mermaid diagram or image (issue #1491), or reads as a UI change with no --proposal (issue #1496). Agents pass strict; the other body lint lines stay warnings`).choices([...ISSUE_LINT_MODES]).default("warn")).option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    if (!ISSUE_LINT_MODES.includes(opts.lint ?? "warn")) {
      console.error(`Unknown lint mode "${opts.lint}" — valid: ${ISSUE_LINT_MODES.join(", ")}. Nothing was created.`);
      process.exit(1);
    }
    requireFlagWhenMachine(opts, "--title", opts.title);
    const shots = opts.screenshot ?? [];
    const shotCaptions = opts.screenshotCaption ?? [];
    const proposals = opts.proposal ?? [];
    const proposalCaptions = opts.proposalCaption ?? [];
    const shotErr = validateScreenshotSelection(shots, shotCaptions) ?? validateProposalSelection(proposals, proposalCaptions);
    if (shotErr) {
      console.error(shotErr);
      process.exit(1);
    }
    const ctx = await loadCtx(program2);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const title = opts.title ?? await promptText("Title: ");
    let body = opts.body === "-" ? await readStdin() : opts.body ?? "";
    const lint = [...lintIssueTitle(title), ...lintMessageBody(body), ...lintBodyLength(body), ...lintIssueOutcome(body), ...lintJargonGloss(body), ...lintReadability(body, "issue")];
    for (const p of lint)
      console.warn(`⚠️  body lint: ${p}`);
    const visualGap = issueVisualGap(body, { hasImageAttachment: shots.some(isImagePath) || proposals.length > 0 });
    const flow = checkBusinessFlow(body);
    const uiProposalMissing = checkUiProposal(body, { hasProposalAttachment: proposals.length > 0 });
    const refusal = issueStrictRefusal({ gap: visualGap, flowMissing: flow.missing, uiProposalMissing }, opts.lint === "strict");
    if (refusal) {
      const blocked = [...flow.missing ? ["no-business-flow"] : [], ...uiProposalMissing ? ["no-ui-proposal"] : [], ...visualGap ? ["no-visual"] : []];
      if (opts.json)
        console.log(JSON.stringify({ error: "issue NOT created", blocked, businessFlow: flow.missing, uiProposal: uiProposalMissing, suggestions: visualGap?.suggestions ?? [], lint }));
      else
        console.error(refusal);
      process.exit(EXIT_ISSUE_NO_VISUAL);
    }
    const advise = (tag, text2) => {
      console.warn(`\uD83D\uDCA1 ${tag}: ${text2}`);
      lint.push(text2);
    };
    if (flow.missing)
      advise("business flow", flow.missing);
    if (flow.codeNames.length)
      advise("business flow", formatBusinessFlowCodeNames(flow.codeNames));
    if (uiProposalMissing)
      advise("ui proposal", uiProposalMissing);
    if (visualGap)
      advise("picture", formatVisualGap(visualGap));
    duplicatePreflight(repo, title, opts);
    const { assignees, auto: assigneesAuto } = resolveCreateAssignees(opts.assignee, opts.assign === false);
    const media = [...shots, ...proposals];
    if (media.length > 0) {
      for (const p of media) {
        const size = statSync(p).size;
        if (size > MAX_SCREENSHOT_BYTES) {
          const msg = `${p}: ${(size / (1 << 20)).toFixed(1)}MB exceeds the 8MB per-file limit — issue NOT created.`;
          if (opts.json)
            console.log(JSON.stringify({ error: msg }));
          else
            console.error(msg);
          process.exit(1);
        }
      }
      const files = media.map((p) => ({ filename: basename3(p), data: new Uint8Array(readFileSync4(p)) }));
      const urls = [];
      try {
        for (const batch of packMediaBatches(files)) {
          urls.push(...(await ctx.client.uploadMedia(ctx.creds.org, ctx.project.projectId, batch)).urls);
        }
      } catch (e) {
        const msg = `${proposals.length ? "Screenshot or proposal" : "Screenshot"} upload failed — issue NOT created: ${e.message}`;
        if (opts.json)
          console.log(JSON.stringify({ error: msg }));
        else {
          console.error(msg);
          console.error("Retry, or create without --screenshot/--proposal and attach via `issue evidence --image` once the issue exists.");
        }
        process.exit(1);
      }
      if (urls.length !== files.length) {
        const msg = `Upload returned ${urls.length} URL(s) for ${files.length} file(s) — issue NOT created.`;
        if (opts.json)
          console.log(JSON.stringify({ error: msg }));
        else
          console.error(msg);
        process.exit(1);
      }
      const hosted = files.map((f, i) => ({ filename: f.filename, url: urls[i] }));
      const sections = [
        renderScreenshotsSection(hosted.slice(0, shots.length).map((h, i) => ({ ...h, caption: shotCaptions[i] })), proposals.length ? PROPOSAL_IMAGE_WIDTH : undefined),
        renderProposalSection(hosted.slice(shots.length).map((h, i) => ({ ...h, caption: proposalCaptions[i] })))
      ].filter(Boolean).join(`

`);
      body = placeMediaSections(body, sections);
    } else {
      body = placeMediaSections(body, "");
    }
    if (!opts.claim) {
      createIssueGuarded({ repo, title, body, labels: opts.label ?? [], assignees, assigneesAuto, lint }, opts, { skipPreflight: true });
      return;
    }
    const created = createIssueGuarded({ repo, title, body, labels: opts.label ?? [], assignees, assigneesAuto, lint }, opts, { skipPreflight: true, skipEmit: true });
    const agent = opts.agent ?? process.env.SHIPFLOW_AGENT ?? hostname2();
    let claimed = false;
    let claimConflict;
    let claimWarning;
    try {
      const claim = await ctx.client.claimIssue(ctx.creds.org, ctx.project.projectId, created.number, {
        repo,
        agent,
        ttlMinutes: opts.ttl ? parseInt(opts.ttl, 10) : undefined
      });
      reportClaimReflection(repo, created.number, claim.reflectionWarnings);
      claimed = true;
    } catch (e) {
      if (e instanceof ClaimConflictError) {
        claimConflict = e.message;
      } else {
        claimWarning = flattenCause(e);
        console.warn(`⚠️  Issue #${created.number} created, but claim failed (continuing unlocked): ${claimWarning}`);
      }
    }
    if (claimed && localRepoMatches(repo)) {
      recordBranchIssue(created.number);
      syncOrcaIssueClaimed({ repo, issueNumber: created.number, issueUrl: created.url });
    }
    if (claimConflict) {
      emit(opts, { ...created, claimed: false, claimConflict }, () => {
        console.error(`⛔ Issue #${created.number} created (${created.url}), but claim is taken: ${claimConflict}`);
      });
      process.exit(3);
    }
    emit(opts, { ...created, claimed, ...claimWarning ? { claimWarning } : {} }, () => {
      const who = created.assignees.length > 0 ? ` — assigned to ${created.assignees.map((a) => `@${a}`).join(", ")}` : "";
      const tag = claimed ? ` (claimed by ${agent})` : " (claim failed — unlocked)";
      console.log(`${created.url}${who}${tag}`);
    });
  }));
  issue.command("match <query>").description("Find open issues and related open PRs matching a short fix/feature description, annotated with active claims (issue #1499)").option("--repo <fullname>", "Override target repo").option("--limit <n>", "Max candidates to return (default 10)").option("--scan-limit <n>", `Open issues to scan (default ${DUPLICATE_SCAN_LIMIT})`).option("--no-prs", "Skip scanning open PRs for related pull requests").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (query, opts) => {
    const ctx = await loadCtx(program2);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const limit = opts.limit ? Math.max(1, parseInt(opts.limit, 10)) : 10;
    const scanLimit = opts.scanLimit ? Math.max(1, parseInt(opts.scanLimit, 10)) : DUPLICATE_SCAN_LIMIT;
    const open = ghIssueList(repo, "open", scanLimit);
    let claimsUnavailable = false;
    const claims = await ctx.client.listClaims(ctx.creds.org, ctx.project.projectId).catch(() => {
      claimsUnavailable = true;
      return [];
    });
    const claimByNumber = new Map(claims.filter((c) => c.repo.toLowerCase() === repo.toLowerCase()).map((c) => [c.issueNumber, { agent: c.agent ?? null, actor: c.actor, expiresAt: c.expiresAt }]));
    const matches = matchOpenIssues(query, open, { limit }).map((m) => ({
      ...m,
      claimedBy: claimByNumber.get(m.number) ?? null
    }));
    let relatedPrs = [];
    let relatedPrsUnavailable = false;
    let relatedPrsError = "";
    if (opts.prs !== false) {
      try {
        const openPrs = ghPRListMatchable(repo, 100);
        relatedPrs = matchOpenPRs(query, openPrs, {
          limit: Math.min(limit, 5),
          branch: localRepoMatches(repo) ? currentLocalBranch() : undefined,
          issueNumbers: matches.slice(0, 5).map((m) => m.number)
        });
      } catch (e) {
        relatedPrsUnavailable = true;
        relatedPrsError = flattenCause(e);
        console.warn(`⚠️  Could not scan open PRs for related work: ${relatedPrsError}`);
      }
    }
    const issueTrack = resolveIssueTrack();
    const autoPr = resolveAutoPr();
    const autoFix = resolveAutoFix();
    const truncated = open.length >= scanLimit;
    emit(opts, {
      repo,
      query,
      issueTrack,
      autoPr,
      autoFix,
      scanned: open.length,
      truncated,
      claimsUnavailable,
      matches,
      relatedPrs,
      ...relatedPrsUnavailable ? { relatedPrsUnavailable: true } : {}
    }, () => {
      if (matches.length === 0) {
        console.log(`No matching open issues in ${repo} (scanned ${open.length}; issue-track=${issueTrack}; auto-pr=${autoPr}; auto-fix=${autoFix}).`);
      } else {
        const rows = matches.map((m) => [
          `#${m.number}`,
          m.score.toFixed(2),
          m.claimedBy ? `@${m.claimedBy.actor}${m.claimedBy.agent ? ` (${m.claimedBy.agent})` : ""}` : "—",
          m.title
        ]);
        for (const l of renderTable(["Issue", "Score", "Claimed", "Title"], rows))
          console.log(l);
      }
      if (relatedPrs.length > 0) {
        console.log(`
Related open PR(s):`);
        const prRows = relatedPrs.map((p) => [
          `#${p.number}`,
          p.score.toFixed(2),
          p.matchReason,
          p.branch,
          p.title
        ]);
        for (const l of renderTable(["PR", "Score", "Match", "Branch", "Title"], prRows))
          console.log(l);
      } else if (relatedPrsUnavailable) {
        console.log(`
⚠️  Related open PR scan unavailable (${relatedPrsError || "gh pr list failed"}).`);
      }
      if (truncated)
        console.warn(`⚠️  scan window full (${open.length}) — older open issues were not scanned.`);
    }, { pretty: true });
  }));
  issue.command("route [number]").description("Name a developer for an open, unassigned issue via the Issue Triage picker (feature-map contributors); --all sweeps the repo. Best effort: no clear fit leaves the issue unassigned").option("--all", "Route every open, unassigned issue in the repo").option("--limit <n>", "Open unassigned issues to scan with --all (default 200)").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    if (!numberStr && !opts.all) {
      throw new UsageError("issue route: pass an issue number or --all.");
    }
    if (numberStr && opts.all) {
      throw new UsageError("issue route: an issue number and --all are mutually exclusive.");
    }
    const ctx = await loadCtx(program2);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const pickupScope = resolvePickupScope();
    const results = [];
    let targets = [];
    if (opts.all) {
      const limit = opts.limit ? parseInt(opts.limit, 10) : 200;
      targets = ghIssueListFiltered(repo, { state: "open", search: "no:assignee", limit }).filter((i) => i.assignees.length === 0).map((i) => ({ number: i.number, title: i.title }));
    } else {
      const number = parseInt(numberStr, 10);
      const assignees = ghIssueAssignees(repo, number);
      if (assignees.length > 0) {
        results.push({ number, outcome: "already-assigned", assignee: assignees.join(", ") });
      } else {
        targets = [{ number }];
      }
    }
    let repoUnreachable = false;
    for (const t of targets) {
      if (repoUnreachable) {
        results.push({ number: t.number, title: t.title, outcome: "repo-unreachable" });
        continue;
      }
      try {
        const r = await ctx.client.routeIssue(ctx.creds.org, ctx.project.projectId, t.number, { repo });
        results.push({ number: t.number, title: t.title, outcome: r.outcome, assignee: r.assignee });
        if (r.outcome === "repo-unreachable")
          repoUnreachable = true;
      } catch (e) {
        const msg = e.message;
        results.push({ number: t.number, title: t.title, outcome: "error", error: msg });
        if (/GITHUB_REPO_UNREACHABLE|repo unreachable|not reachable by this installation/i.test(msg)) {
          repoUnreachable = true;
        }
      }
    }
    const routed = results.filter((r) => r.outcome === "assigned").length;
    emit(opts, { repo, pickupScope, scanned: targets.length, routed, results }, () => {
      if (results.length === 0)
        console.log(`No open unassigned issues in ${repo}.`);
      for (const r of results)
        console.log(routeLine(r));
      if (results.length > 0)
        console.log(`routed ${routed}/${results.length}`);
      if (pickupScope !== "assigned") {
        console.log("ℹ pickup-scope=all — unassigned issues are already pickable; routing only names a human owner.");
      }
    });
  }));
  issue.command("work <number>").description("Exclusively claim an issue (lock + dump context); exits 3 when another agent holds it").option("--repo <fullname>", "Override target repo").option("--agent <name>", "Agent label recorded on the claim (default: $SHIPFLOW_AGENT or hostname)").option("--ttl <minutes>", "Claim lifetime in minutes (default 120)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const agent = opts.agent ?? process.env.SHIPFLOW_AGENT ?? hostname2();
    try {
      const claim = await ctx.client.claimIssue(ctx.creds.org, ctx.project.projectId, number, {
        repo,
        agent,
        ttlMinutes: opts.ttl ? parseInt(opts.ttl, 10) : undefined
      });
      reportClaimReflection(repo, number, claim.reflectionWarnings);
    } catch (e) {
      if (e instanceof ClaimConflictError) {
        console.error(`⛔ #${number} is taken: ${e.message}`);
        process.exit(3);
      }
      console.warn(`Claim failed (continuing unlocked): ${e.message}`);
    }
    const issueData = ghIssueView(repo, number);
    if (localRepoMatches(repo)) {
      recordBranchIssue(number);
      syncOrcaIssueClaimed({ repo, issueNumber: number, issueUrl: issueData.url });
    }
    const t = await loadTriage(ctx, repo, number);
    printIssueContext(issueData, t.triage, repo, ctx.project, opts, t.unavailable);
  }));
  issue.command("next").description("Pick & claim the next open, unclaimed issue (for the work loop); exits 4 when none remain").option("--repo <fullname>", "Override target repo").option("--label <label>", "Only consider issues with this label").option("--assignee <login>", "Only consider issues assigned to this user (@me = the gh login; default under pickup-scope=assigned)").option("--agent <name>", "Agent label recorded on the claim (default: $SHIPFLOW_AGENT or hostname)").option("--ttl <minutes>", "Claim lifetime in minutes (default 120)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const ctx = await loadCtx(program2);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const agent = opts.agent ?? process.env.SHIPFLOW_AGENT ?? hostname2();
    let assignee = opts.assignee;
    if (assignee === "@me" || assignee === undefined && resolvePickupScope() === "assigned") {
      assignee = resolveMeLogin(assignee === "@me" ? "issue next --assignee @me" : "issue next under pickup-scope=assigned (set pickup-scope all to widen)");
    }
    const open = ghIssueListWithAssociations(repo, 200, assignee, opts.label);
    let claimsUnavailable = false;
    const claims = await ctx.client.listClaims(ctx.creds.org, ctx.project.projectId).catch(() => {
      claimsUnavailable = true;
      return [];
    });
    if (claimsUnavailable) {
      console.warn("⚠️ claims API unreachable — treating issues as unclaimed (claim POST still gates) and skipping stale-label healing.");
    }
    const claimed = new Set(claims.filter((c) => c.repo === repo).map((c) => c.issueNumber));
    if (!claimsUnavailable) {
      const openPRIssues = ghOpenPRClosingIssues(repo);
      for (const i of open) {
        if (!isStaleInProgress(i, claimed, openPRIssues))
          continue;
        try {
          ghIssueRemoveLabel(repo, i.number, IN_PROGRESS_LABEL);
          i.labels = i.labels.filter((l) => l.name !== IN_PROGRESS_LABEL);
          console.warn(`♻️ #${i.number}: stripped stale "${IN_PROGRESS_LABEL}" (no live claim, no open PR) — back in the queue.`);
        } catch (e) {
          console.warn(`stale-label heal failed for #${i.number} (skipping): ${e.message}`);
        }
      }
    }
    const intakeMode = resolveIntakeApproval();
    for (const i of intakeMode === "off" ? [] : open) {
      let approvalState = null;
      let action = decideIntakeGate(i, { intakeMode, armedBefore: null });
      if (action === "check-marker") {
        let armedBefore = null;
        try {
          armedBefore = hasIntakeGateMarker(ghIssueComments(repo, i.number));
        } catch (e) {
          console.warn(`intake gate: could not read #${i.number}'s comments (gated this pass only, nothing written): ${e.message}`);
        }
        let reporterTrusted = false;
        if (armedBefore === false) {
          const att = ghIntakeTrustedAttestation(repo, i.number);
          if (att) {
            reporterTrusted = true;
            console.warn(`\uD83E\uDEAA #${i.number}: filed via ShipFlow for @${att.reporter} (${att.permission} on ${repo}) — intake gate not armed.`);
          }
        }
        action = armedBefore === null ? "gate-this-pass" : decideIntakeGate(i, { intakeMode, armedBefore, reporterTrusted });
        if (action === "check-approval") {
          let approval = "unapproved";
          try {
            const timeline = ghIssueTimelineSignals(repo, i.number, NEEDS_REPORTER_APPROVAL_LABEL);
            const botStrip = timeline.removals.some((r) => r.actorKnown && r.actorIsBot === true);
            const hasIntakeAudit = botStrip && ghIntakeGateAuditCount(repo, i.number) > 0;
            approval = classifyIntakeApproval(timeline.removals, ghIssueBodyRevisions(repo, i.number), timeline.renamedAt, { hasIntakeAudit });
          } catch (e) {
            console.warn(`intake gate: could not read #${i.number}'s approval evidence (withheld this pass, nothing written): ${e.message}`);
          }
          approvalState = approval;
          action = decideIntakeGate(i, { intakeMode, armedBefore, approval });
        }
      }
      if (action === "heal") {
        try {
          ghIssueComment(repo, i.number, renderIntakeHealAudit(i.authorAssociation));
          ghIssueRemoveLabel(repo, i.number, NEEDS_REPORTER_APPROVAL_LABEL);
          i.labels = i.labels.filter((l) => l.name !== NEEDS_REPORTER_APPROVAL_LABEL);
          console.warn(`♻️ #${i.number}: author association ${i.authorAssociation || "unknown"} — cleared "${NEEDS_REPORTER_APPROVAL_LABEL}" (later trusted lookup).`);
        } catch (e) {
          console.warn(`intake gate: heal failed for #${i.number} (label left in place): ${e.message}`);
        }
        continue;
      }
      if (action === "none")
        continue;
      i.labels = [...i.labels, { name: NEEDS_REPORTER_APPROVAL_LABEL }];
      if (action === "gate-unapproved") {
        console.warn(`\uD83D\uDD12 #${i.number}: gate armed and no ${NEEDS_REPORTER_APPROVAL_LABEL} removal on record — ` + "withheld this pass, nothing written (another loop may have just armed it).");
        continue;
      }
      if (action === "gate-this-pass") {
        console.warn(`\uD83D\uDD12 #${i.number}: author association unreadable — gated for THIS pass only, no label written. ` + `If this persists, the association lookup is failing, not the author.`);
        continue;
      }
      try {
        ghEnsureLabel(repo, NEEDS_REPORTER_APPROVAL_LABEL);
        ghIssueAddLabels(repo, i.number, [NEEDS_REPORTER_APPROVAL_LABEL]);
        const reArm = approvalState === "stale";
        ghIssueComment(repo, i.number, [
          reArm ? `\uD83D\uDD12 **Intake gate re-armed** — this issue was approved, but its **body or title changed after** that approval, so the ShipFlow loop is no longer holding a maintainer's sign-off on the content it would build.` : `\uD83D\uDD12 **Intake gate** — this issue was filed from outside the code org (\`${i.authorAssociation || "unknown"}\`), so the ShipFlow loop will not build it until a maintainer approves.`,
          "",
          reArm ? `**To re-approve:** reply with a confirmation token after reading the current text, or remove the \`${NEEDS_REPORTER_APPROVAL_LABEL}\` label.` : `**To approve:** reply with a confirmation token, or remove the \`${NEEDS_REPORTER_APPROVAL_LABEL}\` label. The loop arms this gate **once**.`,
          "",
          SHIPFLOW_CONTRACT.intentGate.releaseHint,
          "",
          INTAKE_GATE_MARKER
        ].join(`
`));
        console.warn(reArm ? `\uD83D\uDD12 #${i.number}: edited after approval — intake gate re-armed, needs a fresh approval.` : `\uD83D\uDD12 #${i.number}: author association ${i.authorAssociation || "unknown"} — needs an approval from the code org before the loop builds it.`);
      } catch (e) {
        console.warn(`intake gate: could not label #${i.number} (still gated this tick): ${e.message}`);
      }
    }
    const healed = [];
    for (const i of open) {
      if (!i.labels.some((l) => l.name === NEEDS_HUMAN_LABEL))
        continue;
      try {
        const reply = findHumanReplyAfterEscalation(ghIssueComments(repo, i.number));
        if (!reply)
          continue;
        const decisions = parseDecisionRepliesLoose(reply.body);
        let recorded = false;
        try {
          ghEnsureLabel(repo, LOOP_PROCEED_LABEL);
          ghIssueAddLabels(repo, i.number, [LOOP_PROCEED_LABEL]);
          if (!i.labels.some((l) => l.name === LOOP_PROCEED_LABEL)) {
            i.labels = [...i.labels, { name: LOOP_PROCEED_LABEL }];
          }
          recorded = true;
        } catch (e) {
          console.warn(`needs-human heal: could not record "${LOOP_PROCEED_LABEL}" on #${i.number} (proceeding stamp + ACK still land): ${e.message}`);
        }
        if (typeof i.body === "string") {
          const nextBody = stampJudgeProceeding(i.body);
          if (nextBody === i.body) {
            recorded = recorded || parseJudgeBlock(i.body)?.state === "proceeding";
          } else {
            try {
              ghIssueEditBody(repo, i.number, nextBody);
              i.body = nextBody;
              recorded = true;
            } catch (e) {
              console.warn(`needs-human heal: could not stamp proceeding on #${i.number} (label + ACK still land): ${e.message}`);
            }
          }
        }
        if (!recorded) {
          console.warn(`needs-human heal: no durable record written for #${i.number} — leaving "${NEEDS_HUMAN_LABEL}" on, retrying next tick.`);
          continue;
        }
        ghIssueRemoveLabel(repo, i.number, NEEDS_HUMAN_LABEL);
        i.labels = i.labels.filter((l) => l.name !== NEEDS_HUMAN_LABEL);
        try {
          ghIssueComment(repo, i.number, renderReplyAck(decisions));
        } catch (e) {
          console.warn(`needs-human heal: ACK comment failed on #${i.number} (label already cleared, proceeding): ${e.message}`);
        }
        healed.push({ number: i.number, decisions });
        const records = [
          ...i.labels.some((l) => l.name === LOOP_PROCEED_LABEL) ? [`"${LOOP_PROCEED_LABEL}"`] : [],
          ...typeof i.body === "string" && parseJudgeBlock(i.body)?.state === "proceeding" ? ["judge proceeding"] : []
        ].join(" + ");
        console.warn(`\uD83D\uDEA7 #${i.number}: human replied after the escalation — cleared "${NEEDS_HUMAN_LABEL}", recorded ${records}, acknowledged (${decisions.length ? decisions.map((d) => `${d.n}: ${d.answer}`).join(" · ") : "free text"}), competing this tick.`);
      } catch (e) {
        console.warn(`needs-human heal failed for #${i.number} (still parked): ${e.message}`);
      }
    }
    for (const i of open) {
      if (!i.labels.some((l) => l.name === WAITING_ON_LABEL) || claimed.has(i.number))
        continue;
      try {
        const dep = extractWaitingOnDep(ghIssueComments(repo, i.number));
        if (!dep)
          continue;
        if (ghIssueOrPrState(dep.repo, dep.number) !== "closed")
          continue;
        ghIssueRemoveLabel(repo, i.number, WAITING_ON_LABEL);
        i.labels = i.labels.filter((l) => l.name !== WAITING_ON_LABEL);
        ghIssueComment(repo, i.number, renderReadmitBody(dep));
        console.warn(`⏳ #${i.number}: dependency ${dep.repo}#${dep.number} closed — cleared "${WAITING_ON_LABEL}", competing this tick.`);
      } catch (e) {
        console.warn(`waiting-on heal failed for #${i.number} (still waiting): ${e.message}`);
      }
    }
    const sliceMergedParents = ghMergedPartOfParents(repo);
    const matching = open.filter((i) => isActionableForPickup(i, {
      claimed: claimed.has(i.number),
      label: opts.label,
      assignee,
      intakeMode,
      sliceMergedParents,
      openIssues: open,
      claimedNumbers: claimed
    }));
    const candidates = sortIssuesForPickup(matching);
    let raced = 0;
    for (const cand of candidates) {
      let claim;
      try {
        claim = await ctx.client.claimIssue(ctx.creds.org, ctx.project.projectId, cand.number, {
          repo,
          agent,
          ttlMinutes: opts.ttl ? parseInt(opts.ttl, 10) : undefined
        });
      } catch (e) {
        if (e instanceof ClaimConflictError) {
          raced++;
          continue;
        }
        console.warn(`Claim failed for #${cand.number} (skipping): ${e.message}`);
        continue;
      }
      reportClaimReflection(repo, cand.number, claim.reflectionWarnings);
      const issueData = ghIssueView(repo, cand.number);
      if (localRepoMatches(repo)) {
        recordBranchIssue(cand.number);
        syncOrcaIssueClaimed({ repo, issueNumber: cand.number, issueUrl: issueData.url });
      }
      const t = await loadTriage(ctx, repo, cand.number);
      printIssueContext(issueData, t.triage, repo, ctx.project, opts, t.unavailable, healed.length ? { healed } : {});
      return;
    }
    const reason = raced === candidates.length && raced > 0 ? "all_candidates_raced" : "no_actionable_issues";
    emit(opts, { issue: null, reason, ...healed.length ? { healed } : {} }, () => console.log(reason === "all_candidates_raced" ? `⏳ All ${raced} candidate(s) were claimed by other agents this tick — retry next tick.` : "✅ No actionable issues — every open issue is claimed or filtered out."), { pretty: true });
    process.exit(4);
  }));
  issue.command("close <number>").description("Close an agent-filed issue only after a fresh, complete zero-slice review").requiredOption("--decision-file <path>", "Versioned review decision and exact target snapshot").option("--repo <fullname>", "Override target repo").option("--agent <name>", "Own claim agent (default: SHIPFLOW_AGENT or hostname)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const result = await closeFromDecision(ctx, repo, /^[1-9][0-9]*$/.test(numberStr) ? number : Number.NaN, opts.decisionFile, opts.agent || process.env.SHIPFLOW_AGENT || hostname2());
    if (result.message)
      console.error(`Issue close ${result.status}: ${result.message}. Next: ${result.nextAction}.`);
    emit(opts, result, () => console.log(`#${number}: ${result.status}; state=${result.closed === null ? "unknown" : result.closed ? "closed" : "open"}, reason=${result.stateReason ?? "unknown"}, audit=${result.auditCommentUrl ?? "none"}.`));
    if (result.exitCode)
      process.exit(result.exitCode);
  }));
  issue.command("done <number>").description("Release an issue (signal only)").option("--reason <reason>", "Why you're releasing it (e.g. blocked, finished)").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const reason = opts.reason ?? "";
    await ctx.client.signal(ctx.creds.org, ctx.project.projectId, "issues", number, "release-claim", { repo, reason });
    emit(opts, { number, released: true, reason }, () => console.log(`Released #${number}.`));
  }));
  issue.command("point-confirm <number>").description("Point an issue at its gated PR with one visible line; preserve labels, claims, precedents and gate authorization").requiredOption("--for-pr <number>", "The linked PR awaiting reporter confirmation").requiredOption("--once-reason <token>", `The inbox refusal: ${CONFIRMATION_POINTER_REASONS.join(", ")}`).option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const once = parseEscalateOnceKey(opts.forPr, opts.onceReason);
    if (!once || once instanceof Error)
      throw new UsageError(once instanceof Error ? once.message : "A confirmation pointer requires a once-key.");
    if (!/^\d+$/.test(numberStr) || !Number.isSafeInteger(Number(numberStr)) || Number(numberStr) <= 0) {
      throw new UsageError("The parent must be a positive issue number.");
    }
    try {
      formatConfirmationPointer(opts.repo ?? "owner/repo", once);
    } catch (e) {
      throw new UsageError(e.message);
    }
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    let body;
    try {
      body = formatConfirmationPointer(repo, once);
    } catch (e) {
      throw new UsageError(e.message);
    }
    const pr = ghPRView(repo, once.pr);
    if (pr.number !== once.pr || ghIssueOrPrState(repo, once.pr) !== "open" || !pr.labels?.some((l) => l.name === SHIPFLOW_CONTRACT.labels.names.needsReporterReview) || !linkedIssueNumbers(pr).includes(number)) {
      throw new UsageError(`PR #${once.pr} must be open, carry needs-reporter-review, and link issue #${number} via Closes or Part of.`);
    }
    const alreadyNotified = ghIssueComments(repo, number).some((c) => c.viewerDidAuthor && hasEscalateOnceMarker(c.body, once.pr, once.reason, repo));
    if (!alreadyNotified)
      ghIssueComment(repo, number, body);
    emit(opts, { number, pr: once.pr, pointed: !alreadyNotified, alreadyNotified, once }, () => console.log(alreadyNotified ? `#${number}: PR #${once.pr} already notified for ${once.reason}.` : body));
  }));
  issue.command("escalate <number>").description("Hand an issue to a human: label needs-human + comment why. Keeps the work lock so the loop skips it this run.").option("--reason <reason>", "Why it's blocked / what a human must decide; no literal backticks").option("--reason-file <path>", "UTF-8 reason file; '-' reads stdin; mutually exclusive with --reason").option("--category <key>", `Why this class of work is gated on a human — shown as a badge on the comment's first line. One of: ${Object.keys(ESCALATION_CATEGORIES).join(", ")}`).option("--owner <login>", "Accountable human named on the comment (default: signoff-owner config, else the issue author)").option("--update", "Edit the loop's latest \uD83D\uDEA7 escalation comment in place instead of stacking a new one").option("--force", "Skip the reason lint (open question without recommendation / not self-contained / no action section)").option("--repo <fullname>", "Override target repo").option("--keep-in-progress", "Keep the \uD83E\uDD16 in-progress label (default: swap it for needs-human)").option("--release", "Also release the ShipFlow claim (default: keep it so the loop won't re-pick it this run)").option("--for-pr <number>", "The PR whose inbox row owed this escalation — stamps the permanent once-key. Use WITH --once-reason (issue #488)").option("--once-reason <token>", `The escalate-once reason from the inbox row (\`escalateOnceReason\`). One of: ${ESCALATE_ONCE_REASONS.join(", ")}`).option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    if (opts.reason !== undefined && opts.reasonFile !== undefined) {
      throw new UsageError("issue escalate: --reason and --reason-file are mutually exclusive — pass one or the other.");
    }
    if (opts.category && !(opts.category in ESCALATION_CATEGORIES)) {
      console.error(`Unknown escalation category "${opts.category}" — valid: ${Object.keys(ESCALATION_CATEGORIES).join(", ")}`);
      process.exit(1);
    }
    const once = parseEscalateOnceKey(opts.forPr, opts.onceReason);
    if (once instanceof Error) {
      console.error(once.message);
      process.exit(1);
    }
    if (once && opts.update) {
      console.error("--update cannot carry an escalate-once key: an escalate-once row gets exactly one escalation, ever, and it must arrive as a new comment a human is notified of (issue #488). Drop --update on an `escalateOnce` row.");
      process.exit(1);
    }
    const reason = (opts.reasonFile !== undefined ? readFileSync4(opts.reasonFile === "-" ? 0 : opts.reasonFile, "utf8") : opts.reason ?? "").trim();
    if (!opts.force) {
      const problems = lintEscalationReason(reason);
      if (problems.length) {
        console.error("Escalation reason failed lint — fix the reason (or pass --force):");
        for (const p of problems)
          console.error(`  • ${p}`);
        process.exit(1);
      }
    }
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const owner = normalizeOwner(opts.owner ?? resolveSignoffOwner() ?? ghIssueAuthor(repo, number));
    let body;
    try {
      body = formatEscalationBody(reason, {
        category: opts.category,
        owner,
        once,
        repo,
        ...opts.update ? { updatedAt: new Date } : {}
      });
    } catch (e) {
      console.error(e.message);
      process.exit(1);
    }
    let viewed;
    if (!opts.update && !once && !opts.force) {
      viewed = ghIssueView(repo, number);
      const labelsNow = viewed.labels.map((l) => l.name);
      if (labelsNow.includes(NEEDS_HUMAN_LABEL)) {
        const live = findLatestEscalationComment(ghIssueComments(repo, number));
        if (live) {
          throw new UsageError(`#${number} already has a live \uD83D\uDEA7 escalation (comment ${live.id}) and the ${NEEDS_HUMAN_LABEL} label is still on — ` + "re-escalate with --update so the human sees ONE current ask (message-style.md: one live escalation per issue), or --force to stack a second banner deliberately.");
        }
      }
    }
    let precedent;
    let disclosure;
    let surfaced = false;
    if (opts.category && !opts.update) {
      try {
        precedent = await ctx.client.matchPrecedent(ctx.creds.org, ctx.project.projectId, {
          category: opts.category,
          reason,
          repo,
          issue: number,
          ...once ? { surfaceOnly: true } : {}
        });
        if (!once && precedent?.outcome === "apply" && precedent.precedent) {
          disclosure = formatPrecedentDisclosure(precedent);
        } else if (precedent && precedent.precedent && (precedent.outcome === "suggest" || precedent.outcome === "reconfirm" || Boolean(once) && precedent.outcome === "apply")) {
          body = `${body}

${formatPrecedentSuggestion(precedent)}`;
          surfaced = true;
        }
      } catch {
        precedent = undefined;
        disclosure = undefined;
        surfaced = false;
      }
    }
    if (!once && precedent?.outcome === "apply" && precedent.precedent && disclosure !== undefined) {
      ghIssueComment(repo, number, disclosure);
      emit(opts, {
        number,
        escalated: false,
        autoResolved: true,
        reason,
        category: opts.category ?? null,
        once: once ?? null,
        precedent: { outcome: precedent.outcome, answer: precedent.precedent.answer, sourceIssue: precedent.precedent.sourceIssue }
      }, () => console.log(`\uD83D\uDD01 #${number} auto-resolved from your #${precedent.precedent.sourceIssue} decision — disclosure posted, reply \`undo\` to reverse.`));
      return;
    }
    const proceedingSkip = (v) => !shouldAddNeedsHuman({ update: true, labels: v.labels.map((l) => l.name), body: v.body ?? "" });
    const emitProceedingSkip = () => emit(opts, {
      number,
      escalated: false,
      skipped: "human-proceeding",
      label: null,
      released: false,
      reason,
      owner: owner ?? null,
      category: opts.category ?? null,
      updated: false,
      once: once ?? null,
      precedent: null
    }, () => console.log(`⏭ #${number} already proceeding after a human reply — not re-parking.`));
    if (opts.update && !opts.force) {
      try {
        viewed = viewed ?? ghIssueView(repo, number);
      } catch (e) {
        viewed = undefined;
        console.warn(`escalate --update: could not read #${number} (retrying once before re-parking; a human ACK may be overwritten): ${e.message}`);
      }
      if (viewed && proceedingSkip(viewed)) {
        emitProceedingSkip();
        return;
      }
    }
    if (!opts.update || opts.force || !viewed) {
      try {
        viewed = ghIssueView(repo, number);
      } catch (e) {
        viewed = undefined;
        console.warn(`escalate: could not read #${number} — judge block not stamped back to waiting (may stay "proceeding" on a re-parked issue): ${e.message}`);
      }
      if (opts.update && !opts.force && viewed && proceedingSkip(viewed)) {
        emitProceedingSkip();
        return;
      }
      if (!viewed || viewed.labels.some((l) => l.name === LOOP_PROCEED_LABEL)) {
        try {
          ghIssueRemoveLabel(repo, number, LOOP_PROCEED_LABEL);
        } catch (e) {
          console.warn(`escalate: could not remove "${LOOP_PROCEED_LABEL}" from #${number}: ${e.message}`);
        }
      }
      if (typeof viewed?.body === "string" && parseJudgeBlock(viewed.body)?.state === "proceeding") {
        const nextBody = stampJudgeWaiting(viewed.body);
        if (nextBody !== viewed.body) {
          try {
            ghIssueEditBody(repo, number, nextBody);
          } catch (e) {
            console.warn(`escalate: could not stamp waiting on #${number} (label + \uD83D\uDEA7 still land): ${e.message}`);
          }
        }
      }
    }
    ghEnsureLabel(repo, NEEDS_HUMAN_LABEL, "d93f0b", "ShipFlow loop needs a human to decide");
    ghIssueAddLabels(repo, number, [NEEDS_HUMAN_LABEL]);
    if (!opts.keepInProgress)
      ghIssueRemoveLabel(repo, number, IN_PROGRESS_LABEL);
    let updated = false;
    if (opts.update) {
      const existing = findLatestEscalationComment(ghIssueComments(repo, number));
      if (existing) {
        ghUpdateIssueComment(existing.id, preserveEscalateOnceMarkers(body, existing.body));
        updated = true;
      }
    }
    if (!updated)
      ghIssueComment(repo, number, body);
    let released = false;
    if (opts.release) {
      released = await signalBestEffort(ctx, "issues", number, "release-claim", { repo, reason: `escalated: ${reason}` }, "Escalated, but the release signal failed");
    }
    syncOrcaIssueEscalated({ repo, issueNumber: number, category: opts.category });
    emit(opts, {
      number,
      escalated: true,
      label: NEEDS_HUMAN_LABEL,
      released,
      reason,
      owner: owner ?? null,
      category: opts.category ?? null,
      updated,
      once: once ?? null,
      precedent: surfaced ? { outcome: precedent.outcome, sourceIssue: precedent.precedent.sourceIssue, answer: precedent.precedent.answer } : null
    }, () => console.log(`\uD83D\uDEA7 #${number} escalated${updated ? " (existing \uD83D\uDEA7 comment updated)" : ""} → labelled "${NEEDS_HUMAN_LABEL}"${owner ? `, owner @${owner}` : ""}${surfaced ? ", precedent on file surfaced" : ""}${released ? " and claim released" : " (claim kept — loop skips it this run)"}.`));
  }));
  const collectDecisions = (v, prev) => prev.concat([v]);
  issue.command("judge <number>").description(`Upsert the Judge block at the TOP of the issue body — ≤4 lines a human reads to decide: state, PR/blocker, the replies to type, impact (issue #969). Idempotent; "since" survives while the state is unchanged. States: ${JUDGE_STATES.join(" | ")}.`).requiredOption("--state <state>", `One of ${JUDGE_STATES.join(", ")}`).option("--pr <number>", "The PR carrying the fix (required for state=review)").option("--pr-status <text>", 'PR standing in ≤8 words: "green (CI 2/2, scan clean)", "approved", "CI red"').option("--blocker <text>", 'What stops it and who owns that: "feature-map gate → #965". For state=blocked without it, the ⏳ waiting-on chain is walked and rendered: "#1548 → #1544 → waits on you"').option("--fan-out", 'state=waiting: count the open ⏳ waiting-on issues that transitively wait on this one and show "unblocks N issues" in the header').option("--decide <reply>", 'Repeatable. A reply the human can type + its consequence: "1: done → loop re-reviews" (≥1 required for state=waiting)', collectDecisions, []).option("--impact <text>", "What it costs if nobody acts (default: hoisted from the body's **Impact** line)").option("--progress <0-5>", "Override the pipeline meter (default derived: claimed 1 · PR open 3 · approved 4 · merged 5)").option("--since <iso>", "When the current state began (default: kept from the existing block while the state is unchanged, else now)").option("--repo <fullname>", "Override target repo").option("--dry-run", "Render and report without editing the issue").option("--json", "Output JSON").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    if (!isJudgeState(opts.state))
      throw new UsageError(`--state must be one of ${JUDGE_STATES.join(", ")} (got ${JSON.stringify(opts.state)})`);
    const pr = opts.pr != null ? parseInt(opts.pr, 10) : undefined;
    if (opts.pr != null && (!Number.isFinite(pr) || pr <= 0))
      throw new UsageError(`--pr must be a PR number (got ${JSON.stringify(opts.pr)})`);
    const progress = opts.progress != null ? parseInt(opts.progress, 10) : undefined;
    if (opts.progress != null && (!Number.isFinite(progress) || progress < 0 || progress > 5))
      throw new UsageError(`--progress must be 0–5 (got ${JSON.stringify(opts.progress)})`);
    const current = ghIssueView(repo, number);
    const existing = parseJudgeBlock(current.body ?? "");
    if (opts.since != null && Number.isNaN(Date.parse(opts.since)))
      throw new UsageError(`--since must be an ISO timestamp (got ${JSON.stringify(opts.since)})`);
    const since = opts.since != null ? new Date(opts.since).toISOString() : existing && existing.state === opts.state ? existing.since : new Date().toISOString();
    const toChainIssue = (n, view) => ({
      number: n,
      title: view.title,
      state: /closed/i.test(view.state) ? "closed" : "open",
      labels: view.labels.map((l) => l.name),
      body: view.body,
      comments: ghIssueComments(repo, n).map((c) => ({ body: c.body, viewerDidAuthor: !!c.viewerDidAuthor }))
    });
    const fetchIssue = (n) => {
      try {
        return toChainIssue(n, n === number ? current : ghIssueView(repo, n));
      } catch {
        return null;
      }
    };
    let blocker = opts.blocker;
    let chain = null;
    if (opts.state === "blocked" && !blocker?.trim()) {
      const walked = walkWaitingChain(number, repo, fetchIssue);
      if (walked.hops.length > 1 || walked.crossRepo) {
        chain = renderChain(walked, firstDecideReply(walked.rootIssue?.body));
        blocker = chain;
      }
    }
    let unblocks;
    if (opts.fanOut && opts.state === "waiting") {
      const waiting = ghIssueList(repo, "open", 100, undefined, WAITING_ON_LABEL).filter((i) => i.number !== number).map((i) => toChainIssue(i.number, i));
      unblocks = fanOut(number, repo, waiting, toChainIssue(number, current));
    }
    const spec = {
      state: opts.state,
      since,
      pr,
      prStatus: opts.prStatus,
      blocker,
      decisions: opts.decide,
      impact: opts.impact ?? extractImpact(current.body ?? ""),
      progress,
      acceptance: extractAcceptance(current.body ?? ""),
      unblocks
    };
    const problems = validateJudgeSpec(spec);
    if (problems.length)
      throw new UsageError(`Judge block refused:
- ${problems.join(`
- `)}`);
    const block = renderJudgeBlock(spec);
    const body = upsertJudgeBlock(current.body ?? "", block);
    if (!opts.dryRun)
      ghIssueEditBody(repo, number, body);
    const lines = linesToAction(body);
    emit(opts, { number, state: spec.state, since, pr: pr ?? null, decisions: countJudgeDecisions(spec.decisions), chain, unblocks: unblocks ?? null, acceptance: spec.acceptance, linesToAction: lines, updated: existing != null, dryRun: !!opts.dryRun, block }, () => console.log(`${opts.dryRun ? "(dry-run) " : ""}Judge block ${existing ? "updated" : "added"} on #${number}: state=${spec.state}, lines-to-action ${lines < 0 ? "none" : lines}.

${block}`));
  }));
  issue.command("brief <number>").description("Post or refresh the ONE live loop comment on an issue (intake brief / 'Unknowns & assumptions'). A second run edits the same comment in place and folds the previous text under History — the thread never grows a second intake table (issue #969).").requiredOption("--body-file <path>", "Markdown body; '-' reads stdin").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const brief = readFileSync4(opts.bodyFile === "-" ? 0 : opts.bodyFile, "utf8").trim();
    if (!brief)
      throw new UsageError("--body-file is empty");
    const existing = findLatestIntakeComment(ghIssueComments(repo, number));
    const body = renderIntakeBody(brief, existing?.body);
    if (existing)
      ghUpdateIssueComment(existing.id, body);
    else
      ghIssueComment(repo, number, body);
    emit(opts, { number, updated: existing != null, commentId: existing?.id ?? null }, () => console.log(`Intake brief ${existing ? "updated in place (previous text folded under History)" : "posted"} on #${number}.`));
  }));
  issue.command("wait <number>").description("Park an issue on a dependency: label ⏳ waiting-on + comment. Unlike escalate, no human is needed — issue next skips it while the dependency is open and re-admits it automatically when the dependency merges/closes.").option("--on <ref>", "The blocking issue/PR: #123, 123, owner/repo#123, or a GitHub issue/PR URL").option("--reason <reason>", "One line on why this waits", "").option("--repo <fullname>", "Override target repo").option("--keep-in-progress", "Keep the \uD83E\uDD16 in-progress label (default: swap it for ⏳ waiting-on)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    if (!opts.on?.trim()) {
      const msg = "--on <ref> is required — the dependency this issue waits for (#123, owner/repo#123, or a GitHub URL).";
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(msg);
      process.exit(1);
    }
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const dep = parseDependencyRef(opts.on, repo);
    if (!dep) {
      console.error(`Could not parse --on ${JSON.stringify(opts.on)} — use #123, 123, owner/repo#123, or a GitHub issue/PR URL.`);
      process.exit(1);
    }
    if (dep.repo === repo && dep.number === number) {
      console.error(`#${number} cannot wait on itself.`);
      process.exit(1);
    }
    if (ghIssueOrPrState(dep.repo, dep.number) === "closed") {
      console.error(`Dependency ${dep.repo}#${dep.number} is already closed — nothing to wait for; work the issue instead.`);
      process.exit(1);
    }
    const reason = (opts.reason ?? "").trim();
    const depLabel = dep.repo === repo ? `#${dep.number}` : `${dep.repo}#${dep.number}`;
    const body = [
      `⏳ **Waiting on ${depLabel}**${reason ? ` — ${reason}` : ""}`,
      "",
      "The loop skips this issue while the dependency is open and **re-admits it automatically** once the dependency merges or closes. No human action needed.",
      "",
      formatWaitingOnMarker(dep)
    ].join(`
`);
    ghEnsureLabel(repo, WAITING_ON_LABEL, "fbca04", "Blocked by another issue/PR — the ShipFlow loop re-checks automatically");
    ghIssueAddLabels(repo, number, [WAITING_ON_LABEL]);
    if (!opts.keepInProgress)
      ghIssueRemoveLabel(repo, number, IN_PROGRESS_LABEL);
    ghIssueComment(repo, number, body);
    const released = await signalBestEffort(ctx, "issues", number, "release-claim", { repo, reason: `waiting on ${dep.repo}#${dep.number}` }, "Parked as waiting, but the release signal failed");
    emit(opts, { number, waiting: true, label: WAITING_ON_LABEL, on: `${dep.repo}#${dep.number}`, released, reason }, () => console.log(`⏳ #${number} waiting on ${depLabel} — labelled "${WAITING_ON_LABEL}"${released ? ", claim released" : ""}; the loop re-admits it when the dependency closes.`));
  }));
  issue.command("evidence <number>").description("Attach testing evidence covering all possible states added, deleted, and updated in the current code changes. Screenshots must show the fix: --before AND --after pairs, one per changed surface and state, named with --label — or --actual alone when filing a bug that has no fix yet (reporter thread + a PR comment, or the issue if no --pr)").option("--before <path...>", "Screenshot(s) BEFORE the fix — before[i] pairs with after[i] across every added, updated, and deleted state").option("--after <path...>", "Screenshot(s) AFTER the fix — one per --before across every added, updated, and deleted state").option("--actual <path...>", "Screenshot(s) of the BROKEN state for a bug report — legal alone (no fix exists yet, so there is nothing to pair); can't be combined with --before/--after").option("--label <text...>", 'Name for each pair, by position (e.g. --label "Results: empty state (added)" "Toolbar: export button (deleted)") — attach one labeled pair per surface and per state added, deleted, or updated').option("--before-caption <text...>", "Caption for each --before shot, by position — describes what THAT shot shows (keeps a summary from over-claiming)").option("--after-caption <text...>", "Caption for each --after shot, by position").option("--actual-caption <text...>", "Caption for each --actual shot, by position — what THAT shot shows is broken").option("--image-caption <text...>", "Caption for each supplementary --image/--file, by position").option("--touched <name...>", "Touched feature names — the evidence gallery renders a red gap card for each one without a matching proof pair").option("--image <path...>", "Extra screenshot file(s) — prefer --before/--after").option("--file <path...>", "Supplementary files — a screen recording (mp4/mov/webm), or the test-runner summary (.txt/.log) when the change has no UI surface to screenshot; text renders inline on the PR").option("--pr <n>", "Related PR number — when set, the evidence comment lands on the PR instead of the issue").option("--preview-url <url>", "Testing site URL").option("--caption <text>", "Short note shown with the evidence").option("--api-change <text...>", 'API change detection missed, each starting with + (added) or - (removed), e.g. "+ GET /api/v1/items" "- field email in GET /users" — listed in api-changes.diff (needs --pr)').option("--exposure <text>", 'Sensitive data the change makes public, and to whom — "none" when nothing (needs --pr)').option("--no-api-scan", "Skip the API-changes and exposure scan of the PR diff (text evidence is still redacted)").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const before = opts.before ?? [];
    const after = opts.after ?? [];
    const actual = opts.actual ?? [];
    const labels = opts.label ?? [];
    const beforeCaptions = opts.beforeCaption ?? [];
    const afterCaptions = opts.afterCaption ?? [];
    const actualCaptions = opts.actualCaption ?? [];
    const imageCaptions = opts.imageCaption ?? [];
    const misc = [...opts.file ?? [], ...opts.image ?? []];
    const selErr = validateEvidenceSelection(before, after, misc, labels, beforeCaptions, afterCaptions, imageCaptions, actual, actualCaptions);
    if (selErr) {
      console.error(selErr);
      process.exit(1);
    }
    const author = parseAuthorApiChanges(opts.apiChange ?? []);
    if (author.error) {
      console.error(author.error);
      process.exit(1);
    }
    if (!opts.pr && (author.changes.length > 0 || opts.exposure)) {
      console.error("--api-change and --exposure describe a PR's changes — pass --pr <n>.");
      process.exit(1);
    }
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const toImg = (p) => {
      const data = new Uint8Array(readFileSync4(p));
      if (data.byteLength > MAX_SCREENSHOT_BYTES) {
        console.error(evidenceUploadLimitMessage("file-bytes", basename3(p)));
        process.exit(1);
      }
      return { filename: basename3(p), data };
    };
    const beforeImgs = before.map(toImg);
    const afterImgs = after.map(toImg);
    const actualImgs = actual.map(toImg);
    const redactions = [];
    const miscImgs = misc.map((p) => {
      const img = toImg(p);
      if (!isTextEvidencePath(p))
        return img;
      const r = redactEvidenceText(new TextDecoder().decode(img.data));
      if (r.redacted === 0)
        return img;
      redactions.push({ file: img.filename, count: r.redacted });
      return { filename: img.filename, data: new TextEncoder().encode(r.text) };
    });
    let apiInput = null;
    if (opts.pr && actual.length === 0 && opts.apiScan !== false) {
      apiInput = { routes: [], author: author.changes, hits: [], exposure: opts.exposure, redactions, scannedFiles: 0, scannedLines: 0 };
      try {
        const files = parseDiffFiles(ghPRDiffText(repo, parseInt(opts.pr, 10)));
        const scan = scanExposure(files);
        apiInput = { ...apiInput, routes: detectApiChanges(files), hits: scan.hits, scannedFiles: files.length, scannedLines: scan.scannedLines };
      } catch (e) {
        apiInput.scanSkipped = `PR diff not readable (${flattenCause(e).split(`
`)[0].slice(0, 120)})`;
      }
      if (imageCaptions.length > 0 && imageCaptions.length === miscImgs.length)
        imageCaptions.push("API changes and sensitive data made public");
      miscImgs.push({ filename: "api-changes.diff", data: new TextEncoder().encode(renderApiEvidence(apiInput)) });
    }
    const allImgs = [...beforeImgs, ...afterImgs, ...actualImgs, ...miscImgs];
    const totalBytes = allImgs.reduce((n, img) => n + img.data.byteLength, 0);
    const staging = evidenceNeedsMediaStaging(allImgs.length, totalBytes);
    const onEvidenceErr = (err) => {
      const access = evidenceApiErrorVerdict(err);
      if (access) {
        if (opts.json)
          console.log(JSON.stringify({ error: access.error, code: access.code }));
        console.error(access.note);
        return process.exit(access.exitCode);
      }
      const limit = evidenceLimitRefusalMessage(err);
      if (limit) {
        console.error(limit);
        process.exit(1);
      }
      throw err;
    };
    let res;
    if (!staging) {
      res = await ctx.client.attachEvidence(ctx.creds.org, ctx.project.projectId, number, {
        repo,
        pr: opts.pr ? parseInt(opts.pr, 10) : undefined,
        previewUrl: opts.previewUrl,
        caption: opts.caption,
        before: beforeImgs,
        after: afterImgs,
        labels,
        beforeCaptions,
        afterCaptions,
        imageCaptions,
        touched: opts.touched ?? [],
        actual: actualImgs,
        actualCaptions,
        images: miscImgs
      }).catch(onEvidenceErr);
    } else {
      for (const img of allImgs) {
        if (img.data.byteLength > MAX_EVIDENCE_BYTES_PER_UPLOAD) {
          console.error(evidenceUploadLimitMessage("byte-budget", `${img.filename} is larger than one upload`));
          process.exit(1);
        }
      }
      const hosted = [];
      for (const batch of packMediaBatches(allImgs)) {
        const uploaded = await ctx.client.uploadMedia(ctx.creds.org, ctx.project.projectId, batch).catch(onEvidenceErr);
        if (!uploaded)
          return;
        batch.forEach((f, i) => hosted.push({ filename: f.filename, url: uploaded.urls[i] ?? "" }));
      }
      if (hosted.some((h) => !h.url)) {
        console.error("media staging returned fewer URLs than files — retry the evidence call; never host the shots on a git branch.");
        process.exit(1);
      }
      let cursor = 0;
      const take = (n) => hosted.slice(cursor, cursor += n);
      res = await ctx.client.attachEvidence(ctx.creds.org, ctx.project.projectId, number, {
        repo,
        pr: opts.pr ? parseInt(opts.pr, 10) : undefined,
        previewUrl: opts.previewUrl,
        caption: opts.caption,
        labels,
        beforeCaptions,
        afterCaptions,
        imageCaptions,
        touched: opts.touched ?? [],
        actualCaptions,
        beforeUrls: take(beforeImgs.length),
        afterUrls: take(afterImgs.length),
        actualUrls: take(actualImgs.length),
        imageUrls: take(miscImgs.length)
      }).catch(onEvidenceErr);
    }
    const threadVerdict = evidenceThreadVerdict(res.threadStatus, res.threadNotified, res.threadError);
    const commentVerdict = evidenceCommentVerdict(res.commentStatus, res.githubCommented, !!res.prCommented, res.commentError);
    emit(opts, res, () => {
      const where = [];
      if (res.threadNotified)
        where.push(threadVerdict.partial ? "reporter thread (PARTIAL)" : "reporter thread");
      if (res.prCommented)
        where.push("PR comment");
      if (res.githubCommented)
        where.push("GitHub issue comment");
      console.log(`\uD83E\uDDEA Evidence delivered to: ${where.join(" + ") || "nowhere (check server logs)"}`);
      for (const u of res.threadImageUrls ?? [])
        console.log(`  ${u}`);
      if (!threadVerdict.isError)
        console.log(threadVerdict.note);
      if (!commentVerdict.isError)
        console.log(commentVerdict.note);
    }, { pretty: true });
    if (apiInput) {
      console.warn(apiEvidenceSummary(apiInput));
      const unstated = exposureNotStatedWarning(apiInput);
      if (unstated)
        console.warn(unstated);
    } else if (redactions.length > 0) {
      for (const r of redactions)
        console.warn(`\uD83D\uDD0E redacted ${r.count} value(s) in ${r.file} before upload`);
    }
    const loud = [threadVerdict, commentVerdict].filter((v) => v.isError);
    if (loud.length) {
      for (const v of loud)
        console.error(v.note);
      process.exit(loud[0].exitCode);
    }
  }));
}
function printIssueContext(issueData, triage, repo, project, fmt = {}, triageUnavailable = false, extra = {}) {
  emit(fmt, { issue: issueData, triage, triageUnavailable, project, ...extra }, () => printIssueContextHuman(issueData, triage, repo, triageUnavailable), { pretty: true });
}
function printIssueContextHuman(issueData, triage, repo, triageUnavailable) {
  console.log(`Issue #${issueData.number} — "${issueData.title}"`);
  const facts = [
    ["Repo", repo],
    ["State", issueData.state],
    ["Labels", issueData.labels.map((l) => l.name).join(", ") || "(none)"]
  ];
  if (triage?.priority)
    facts.push(["Priority", triage.priority]);
  if (triage?.relatedFeatures?.length)
    facts.push(["Features", triage.relatedFeatures.join(", ")]);
  console.log("");
  for (const l of renderTable(["Fact", "Value"], facts))
    console.log(l);
  console.log("");
  console.log(issueData.body || "(no body)");
  if (triage) {
    console.log(`
── ShipFlow context ──`);
    if (triage.relatedFiles?.length) {
      console.log("Files likely involved:");
      triage.relatedFiles.slice(0, 10).forEach((f) => console.log(`  - [ ] ${f}`));
    }
    if (triage.relatedCommits?.length) {
      console.log("Recent commits in same area:");
      triage.relatedCommits.slice(0, 5).forEach((c) => console.log(`  ${c}`));
    }
  } else if (triageUnavailable) {
    console.log(`
${TRIAGE_UNAVAILABLE_MARKER}`);
  }
}

// src/commands/intake.ts
init_helpers();
init_gh();
var INTAKE_CLEAR_LIST_LIMIT = 1000;
function hasApprovalLabel2(issue) {
  return issue.labels.some((l) => l.name === NEEDS_REPORTER_APPROVAL_LABEL);
}
function clearLabelledIssue(repo, number, login) {
  ghIssueComment(repo, number, renderIntakeClearAudit(login));
  ghIssueRemoveLabel(repo, number, NEEDS_REPORTER_APPROVAL_LABEL);
}
function parseIssueNumber(raw) {
  const n = parseInt(raw, 10);
  if (!Number.isFinite(n) || n <= 0 || String(n) !== raw.trim()) {
    throw new UsageError(`intake clear: invalid --issue ${raw}`);
  }
  return n;
}
function printReport(r) {
  const clearedList = r.cleared.length ? `: ${r.cleared.map((n) => `#${n}`).join(", ")}` : "";
  console.log(`Cleared ${r.cleared.length} issue(s)${clearedList}.`);
  if (r.skipped.length) {
    console.log(`Skipped ${r.skipped.length} (not labelled): ${r.skipped.map((n) => `#${n}`).join(", ")}`);
  }
  if (r.failed.length) {
    console.log(`Failed ${r.failed.length}: ${r.failed.map((f) => `#${f.number} — ${f.error}`).join("; ")}`);
  }
}
function registerIntakeCommand(program2) {
  const intake = program2.command("intake").description("Intake-gate maintainer actions");
  intake.command("clear").description("Remove needs-reporter-approval (audit comment, then label)").option("--all", "Clear every open issue carrying the label").option("--issue <n>", "Clear one issue by number").option("--repo <fullname>", "Repo (default: the active project's)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const hasAll = !!opts.all;
    const hasIssue = opts.issue !== undefined && opts.issue !== "";
    if (hasAll === hasIssue) {
      throw new UsageError("intake clear: specify exactly one of --all or --issue <n>");
    }
    const issueNumber = hasIssue ? parseIssueNumber(opts.issue) : null;
    const ctx = await loadGhCtx(program2, opts.repo);
    const repo = ctx.project.repoFullName;
    const login = ghCurrentLogin().trim();
    if (!login) {
      throw new UsageError("intake clear: gh login unresolved (`gh api user` failed) — refusing an unattributed audit; check `gh auth status`");
    }
    const report = { cleared: [], skipped: [], failed: [] };
    const targets = [];
    if (hasAll) {
      const listed = ghIssueList(repo, "open", INTAKE_CLEAR_LIST_LIMIT, undefined, NEEDS_REPORTER_APPROVAL_LABEL);
      if (listed.length === INTAKE_CLEAR_LIST_LIMIT) {
        console.warn(`intake clear: listing window is full (${INTAKE_CLEAR_LIST_LIMIT}) — re-run --all if labels remain`);
      }
      targets.push(...listed);
    } else {
      try {
        targets.push(ghIssueView(repo, issueNumber));
      } catch (e) {
        throw new UsageError(`intake clear: could not read #${issueNumber}: ${e.message}`);
      }
    }
    for (const issue of targets) {
      if (!hasApprovalLabel2(issue)) {
        report.skipped.push(issue.number);
        continue;
      }
      try {
        clearLabelledIssue(repo, issue.number, login);
        report.cleared.push(issue.number);
      } catch (e) {
        report.failed.push({ number: issue.number, error: e instanceof Error ? e.message : String(e) });
      }
    }
    emit(opts, report, () => printReport(report), { pretty: true });
    if (report.failed.length)
      process.exit(1);
  }));
}

// src/commands/inbox.ts
init_config();
init_gh();
init_pr_state();
init_escalation_format();

// src/risk-tier.ts
init_pr_state();
var RANK = { low: 0, medium: 1, high: 2 };
var HIGH_RISK_GLOBS = [
  ".github/workflows/**",
  ".github/actions/**",
  ".github/CODEOWNERS",
  "deploy/**",
  "**/Dockerfile*",
  "**/docker-compose*.yml",
  "**/*deploy*.sh",
  "**/*release*.{sh,mjs,js,ts}",
  "scripts/bump-version.mjs",
  "**/install*.sh",
  "**/eas.json",
  "**/ExportOptions.plist",
  "**/fastlane/**",
  "**/app.config.{js,ts}",
  "**/marketplace.json",
  "**/migrations/**",
  "**/migrate/**",
  "**/*.sql",
  "**/schema.prisma",
  "**/.env*",
  "**/*secret*",
  "**/*.sol",
  "contracts/review-*",
  "skills/shipflow/references/loop-reviewer*.md",
  "skills/shipflow/references/loop-gate.md",
  "skills/shipflow/references/loop-mode.md",
  "apps/renaissshipflow-cli/src/pr-state.ts",
  "apps/renaissshipflow-cli/src/commands/pr.ts",
  "apps/renaissshipflow-cli/src/risk-tier.ts"
];
var HIGH_RISK_SEGMENTS = [
  "auth",
  "oauth",
  "session",
  "jwt",
  "permission",
  "permissions",
  "rbac",
  "attest",
  "integrity",
  "billing",
  "payment",
  "payments",
  "stripe",
  "credits",
  "invoice",
  "checkout"
];
var LOW_RISK_GLOBS = [
  "docs/**",
  "**/*.test.*",
  "**/*.spec.*",
  "**/__tests__/**",
  "**/testdata/**",
  "**/*.snap",
  "**/e2e/**",
  "**/i18n/**/messages/**",
  "**/locales/**"
];
var LOW_MD_GLOB = "**/*.md";
var LOW_MD_EXCLUDED_NAMES = ["CLAUDE.md", "AGENTS.md", "REVIEW.md", "DESIGN.md", "SKILL.md"];
var LOW_MD_EXCLUDED_GLOBS = ["skills/**", ".claude/**", ".shipflow/**"];
var REVIEW_POLICY_FILES = ["REVIEW.md", ".shipflow/review.md"];
var FILES_ENDPOINT_CAP = 3000;
function expandBraces(glob) {
  const open = glob.indexOf("{");
  if (open < 0)
    return [glob];
  let depth = 0;
  for (let i = open;i < glob.length; i++) {
    if (glob[i] === "{")
      depth++;
    else if (glob[i] === "}" && --depth === 0) {
      const parts = [];
      let start = open + 1;
      let d = 0;
      for (let j = open + 1;j < i; j++) {
        if (glob[j] === "{")
          d++;
        else if (glob[j] === "}")
          d--;
        else if (glob[j] === "," && d === 0) {
          parts.push(glob.slice(start, j));
          start = j + 1;
        }
      }
      parts.push(glob.slice(start, i));
      const head = glob.slice(0, open);
      const tail = glob.slice(i + 1);
      return parts.flatMap((p) => expandBraces(head + p + tail));
    }
  }
  return [glob];
}
function matchesGlob(glob, path) {
  const p = path.replace(/^\.\//, "").toLowerCase();
  return expandBraces(glob.trim().replace(/^\//, "").toLowerCase()).some((g) => ownsPath(g, p));
}
function riskSegment(path) {
  for (const raw of path.toLowerCase().split("/")) {
    const stem = raw.split(".")[0];
    const hit = HIGH_RISK_SEGMENTS.find((w) => raw === w || stem === w);
    if (hit)
      return hit;
  }
  return null;
}
function isLowRiskPath(path) {
  if (LOW_RISK_GLOBS.some((g) => matchesGlob(g, path)))
    return true;
  if (!matchesGlob(LOW_MD_GLOB, path))
    return false;
  const base = (path.split("/").pop() ?? "").toLowerCase();
  if (LOW_MD_EXCLUDED_NAMES.some((n) => n.toLowerCase() === base))
    return false;
  return !LOW_MD_EXCLUDED_GLOBS.some((g) => matchesGlob(g, path));
}
function fileRiskTier(path, repoHighRisk = []) {
  if (HIGH_RISK_GLOBS.some((g) => matchesGlob(g, path)))
    return "high";
  if (riskSegment(path))
    return "high";
  if (repoHighRisk.some((g) => matchesGlob(g, path)))
    return "high";
  return isLowRiskPath(path) ? "low" : "medium";
}
function parseReviewPolicy(text2) {
  const out = { highRisk: [], twoPerson: [] };
  let into = null;
  for (const line of text2.split(`
`)) {
    const heading = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      const name = heading[1].toLowerCase();
      into = name === "high-risk paths" ? out.highRisk : name === "two-person paths" ? out.twoPerson : null;
      continue;
    }
    if (!into)
      continue;
    const bullet = /^\s*[-*+]\s+(.*)$/.exec(line);
    if (!bullet)
      continue;
    const item = bullet[1].trim();
    const glob = (/^`([^`]+)`/.exec(item)?.[1] ?? item.split(/\s+/)[0] ?? "").trim();
    if (glob)
      into.push(glob);
  }
  return out;
}
function mergeReviewPolicies(policies) {
  return {
    highRisk: [...new Set(policies.flatMap((p) => p.highRisk))],
    twoPerson: [...new Set(policies.flatMap((p) => p.twoPerson))]
  };
}
function classifyRiskTier(input) {
  const policy = input.policy ?? { highRisk: [], twoPerson: [] };
  let tier = "low";
  let reason = `low: all ${input.files.length} file(s) are docs, tests or copy`;
  const raise = (t, why) => {
    if (RANK[t] > RANK[tier]) {
      tier = t;
      reason = `${t}: ${why}`;
    }
  };
  if (input.files.length === 0)
    raise("medium", "no changed files listed");
  if (input.files.length >= FILES_ENDPOINT_CAP)
    raise("medium", `${input.files.length} files; GitHub lists at most ${FILES_ENDPOINT_CAP}`);
  let twoPerson = false;
  for (const f of input.files) {
    raise(fileRiskTier(f, policy.highRisk), f);
    if (!twoPerson && policy.twoPerson.some((g) => matchesGlob(g, f))) {
      twoPerson = true;
      raise("medium", `${f} (two-person path)`);
    }
  }
  for (const raw of input.labels ?? []) {
    const name = raw.trim().toLowerCase();
    if (name === "risk:high")
      raise("high", "label risk:high");
    else if (name === "risk:medium")
      raise("medium", "label risk:medium");
  }
  if (!input.authorTrusted) {
    raise("medium", input.authorNote ?? `author ${input.authorLogin || "unknown"} has no write access`);
  }
  return { tier, reason, twoPerson };
}
var DECISIVE_REVIEW_STATES = new Set(["APPROVED", "CHANGES_REQUESTED", "DISMISSED"]);
function humanApproversAtHead(reviews, headSha) {
  const head = commitSha(headSha);
  if (!head)
    return [];
  const latest = new Map;
  for (const r of reviews) {
    const login = (r.login ?? "").trim();
    if (!login || r.userType !== "User" || login.toLowerCase().endsWith("[bot]"))
      continue;
    if (!DECISIVE_REVIEW_STATES.has((r.state ?? "").toUpperCase()))
      continue;
    latest.set(login.toLowerCase(), { ...r, login });
  }
  const out = [];
  for (const r of latest.values()) {
    if (r.state.toUpperCase() === "APPROVED" && commitSha(r.commitId) === head)
      out.push(r.login);
  }
  return out.sort();
}
function hasWriteAccess(r) {
  return ["admin", "maintain", "write"].includes(r.roleName.toLowerCase()) || ["admin", "write"].includes(r.permission.toLowerCase());
}
function isMaintainer(r) {
  return ["admin", "maintain"].includes(r.roleName.toLowerCase()) || r.permission.toLowerCase() === "admin";
}
var RISK_UNKNOWN_BLOCKER = "risk tier unknown — never merge on an unread risk tier";
var RISK_MERGE_HINT = "authors can't approve their own PR; a person can merge with /shipflow-merge";
function message(e) {
  return String(e?.message ?? e).split(`
`)[0];
}
function shortSha(sha) {
  return sha ? sha.slice(0, 12) : "the current head (head SHA unreadable)";
}
function humanApprovalMet(g) {
  return g.tier !== "unknown" && g.blocker === null && g.approvers.length > 0;
}
function evaluateRiskGate(pr, reads, opts = {}) {
  const head = commitSha(pr.headSha);
  const unknown = (why) => ({
    tier: "unknown",
    reason: `unknown: ${why}`,
    twoPerson: false,
    approvers: [],
    blocker: `${RISK_UNKNOWN_BLOCKER} (${why})`
  });
  let files;
  try {
    files = reads.changedFiles();
  } catch (e) {
    return unknown(`changed files unreadable: ${message(e)}`);
  }
  let policy;
  try {
    policy = mergeReviewPolicies(reads.policyTexts().map(parseReviewPolicy));
  } catch (e) {
    return unknown(`REVIEW.md unreadable: ${message(e)}`);
  }
  const login = (pr.author ?? "").trim();
  let authorTrusted = false;
  let authorNote;
  if (login) {
    try {
      authorTrusted = hasWriteAccess(reads.role(login));
    } catch {
      authorNote = `author ${login}'s permission unreadable`;
    }
  }
  const cls = classifyRiskTier({ files, labels: pr.labels, authorTrusted, authorLogin: login, authorNote, policy });
  const low = cls.tier === "low";
  if (low && !opts.approvalsForLow)
    return { ...cls, approvers: [], blocker: null };
  const needed = cls.twoPerson ? 2 : 1;
  const who = cls.tier === "high" ? "maintainer" : "human";
  const ask = needed === 2 ? `2 ${who} approvals` : `a ${who} approval`;
  const base = `${cls.reason} — needs ${ask} at ${shortSha(head)}`;
  const withNotes = (notes) => {
    const n = notes.filter(Boolean);
    return `${base}${n.length ? ` (${n.join("; ")})` : ""} · ${RISK_MERGE_HINT}`;
  };
  let reviews;
  try {
    reviews = reads.reviews();
  } catch (e) {
    return { ...cls, approvers: [], blocker: low ? null : withNotes([`reviews unreadable: ${message(e)}`]) };
  }
  const approvers = [];
  const unreadable = [];
  for (const l of humanApproversAtHead(reviews, head)) {
    let role;
    try {
      role = reads.role(l);
    } catch {
      unreadable.push(l);
      continue;
    }
    if (cls.tier === "high" ? isMaintainer(role) : hasWriteAccess(role))
      approvers.push(l);
  }
  if (low || approvers.length >= needed)
    return { ...cls, approvers, blocker: null };
  return {
    ...cls,
    approvers,
    blocker: withNotes([
      approvers.length ? `has ${approvers.length}: ${approvers.join(", ")}` : "",
      unreadable.length ? `permission unreadable: ${unreadable.join(", ")}` : ""
    ])
  };
}
var RISK_GATE_NOTICE_MARKER = "<!-- shipflow:risk-gate";
function riskGateNoticeMarker(sha) {
  return `${RISK_GATE_NOTICE_MARKER} sha=${sha} -->`;
}
function renderRiskGateNotice(number, gate, headSha) {
  const who = gate.tier === "high" ? "with maintain or admin permission" : "with write access";
  return [
    `⏸️ **Waiting for a human — ${gate.tier} risk**`,
    "",
    `${gate.blocker}`,
    "",
    "ShipFlow will not merge this PR on the loop's own approval.",
    "",
    "| To merge it | Do this |",
    "| --- | --- |",
    `| **Approve** | an APPROVED review on this commit from an account ${who} (not the PR's author) |`,
    `| **Or merge it yourself** | \`/shipflow-merge ${number}\` — your confirmed merge is the sign-off |`,
    "",
    "Posted once per commit.",
    "",
    riskGateNoticeMarker(headSha)
  ].join(`
`);
}
function hasRiskGateNotice(comments, headSha) {
  const marker = riskGateNoticeMarker(headSha);
  return comments.some((c) => c.viewerDidAuthor && c.body.split(`
`).some((l) => l.trim() === marker));
}
function riskGateNoticeOnHead(comments, headSha) {
  const head = commitSha(headSha);
  if (!head || !comments?.length)
    return false;
  const marker = riskGateNoticeMarker(head);
  return comments.some((c) => c.body.split(`
`).some((l) => l.trim() === marker));
}
function riskGateNoticeMeta(comments, headSha) {
  const head = commitSha(headSha);
  if (!head || !comments?.length)
    return null;
  const marker = riskGateNoticeMarker(head);
  for (const c of comments) {
    const lines = c.body.split(`
`);
    if (!lines.some((l) => l.trim() === marker))
      continue;
    const title = lines.find((l) => /Waiting for a human — \w+ risk/i.test(l));
    const tier = title?.match(/Waiting for a human — (\w+) risk/i)?.[1]?.toLowerCase() ?? "unknown";
    const reason = lines.map((l) => l.trim()).find((l) => /^(medium|high|unknown):/i.test(l) || /needs a .+ approval/i.test(l)) ?? "";
    return { tier, reason };
  }
  return null;
}
function postRiskGateNotice(number, gate, headSha, w) {
  try {
    if (hasRiskGateNotice(w.comments(), headSha))
      return "exists";
  } catch (e) {
    return `unverified: ${message(e)} — not posted, rechecked next pass`;
  }
  try {
    w.post(renderRiskGateNotice(number, gate, headSha));
    return "posted";
  } catch (e) {
    return `failed: ${message(e)}`;
  }
}

// src/commands/inbox.ts
init_helpers();

// src/commands/pr.ts
init_config();
init_gh();
import { execSync as execSync6 } from "node:child_process";
import { closeSync, existsSync as existsSync3, lstatSync, openSync, readFileSync as readFileSync5, rmSync, statSync as statSync2, writeFileSync as writeFileSync3 } from "node:fs";
import { createHash as createHash3 } from "node:crypto";
import { join as join4 } from "node:path";
import { hostname as hostname3 } from "node:os";

// src/pr-monitor.ts
init_pr_state();
var DEFAULT_NO_CI_GRACE_MS = 60000;
function extractFailingChecks(checks) {
  if (!checks?.length)
    return [];
  const out = [];
  for (const c of checks) {
    if (classifyCheck(c) !== "failing")
      continue;
    const name = (c.name || c.context || "unknown").trim();
    const status = (c.status || c.state || "").trim();
    const conclusion = (c.conclusion || c.state || "").trim();
    const workflow = c.workflowName?.trim() || undefined;
    const url = (c.detailsUrl || c.targetUrl || "").trim() || undefined;
    out.push({
      name,
      ...workflow ? { workflow } : {},
      status,
      conclusion,
      ...url ? { url } : {}
    });
  }
  return out;
}
function evaluatePrMonitorSnapshot(input) {
  const prState = (input.pr.state ?? "OPEN").trim().toUpperCase();
  const mergeable = (input.pr.mergeable ?? "").trim().toUpperCase();
  const reviewDecision = (input.pr.reviewDecision ?? "").trim().toUpperCase();
  const currentHeadSha = commitSha(input.pr.headRefOid);
  if (prState === "MERGED" || prState === "CLOSED") {
    return {
      status: "closed",
      done: true,
      needsFix: false,
      action: "none",
      verdict: prState.toLowerCase(),
      reasons: [],
      pendingReasons: [],
      ciState: "none",
      failingChecks: [],
      conflicting: false,
      mergeable,
      reviewDecision,
      shipflowReview: null,
      currentHeadSha
    };
  }
  const ciState = ciStateOf(input.pr.statusCheckRollup);
  const failingChecks = extractFailingChecks(input.pr.statusCheckRollup);
  const conflicting = mergeable === "CONFLICTING";
  if (currentHeadSha && currentHeadSha !== input.targetHead) {
    return {
      status: "head_moved",
      done: true,
      needsFix: false,
      action: "none",
      verdict: "head_moved",
      reasons: ["head_moved"],
      pendingReasons: [],
      ciState,
      failingChecks,
      conflicting,
      mergeable,
      reviewDecision,
      shipflowReview: null,
      currentHeadSha
    };
  }
  const shipflowReview = parseShipFlowReviewForHead({ reviews: input.pr.reviews ?? [], headRefOid: input.targetHead }, input.targetHead, input.trustedAppSlug);
  const reasons = [];
  if (conflicting)
    reasons.push("merge_conflict");
  if (ciState === "failing")
    reasons.push("ci_failing");
  if (reviewDecision === "CHANGES_REQUESTED")
    reasons.push("changes_requested");
  if (shipflowReview?.requestsChanges)
    reasons.push("shipflow_changes_requested");
  if ((shipflowReview?.bodyOnlyFindings.length ?? 0) > 0 && !shipflowReview?.requestsChanges) {
    reasons.push("shipflow_body_findings");
  }
  if (input.unresolvedThreads > 0)
    reasons.push("unresolved_threads");
  if (reasons.length > 0) {
    const action = conflicting ? "fix_conflict" : ciState === "failing" ? "fix_ci" : "fix_review";
    const verdict = shipflowReview ? shipflowReview.verdict : conflicting ? "conflict" : ciState === "failing" ? "ci_failing" : "request_changes";
    return {
      status: "needs_fix",
      done: true,
      needsFix: true,
      action,
      verdict,
      reasons,
      pendingReasons: [],
      ciState,
      failingChecks,
      conflicting,
      mergeable,
      reviewDecision,
      shipflowReview,
      currentHeadSha: currentHeadSha ?? input.targetHead
    };
  }
  const noCiGraceMs = Math.max(0, input.noCiGraceMs ?? DEFAULT_NO_CI_GRACE_MS);
  const withinGrace = !input.once && input.elapsedMs < noCiGraceMs;
  const pendingReasons = [];
  const warnings = [];
  if (mergeable === "UNKNOWN" && withinGrace) {
    pendingReasons.push("mergeability_pending");
  }
  if (ciState === "pending") {
    pendingReasons.push("ci_pending");
  } else if (ciState === "none") {
    if (withinGrace) {
      pendingReasons.push("ci_starting");
    } else if (input.requireCi) {
      warnings.push("no CI checks reported for this head");
    }
  }
  const waitReview = input.waitForShipFlowReview && !input.pr.isDraft;
  if (input.waitForShipFlowReview && input.pr.isDraft) {
    warnings.push("PR is draft — not waiting for ShipFlow review");
  }
  if (waitReview && !shipflowReview) {
    pendingReasons.push("shipflow_review_pending");
  }
  const warning = warnings.length > 0 ? warnings.join("; ") : undefined;
  if (pendingReasons.length > 0) {
    return {
      status: "pending",
      done: false,
      needsFix: false,
      action: "none",
      verdict: "pending",
      reasons: [],
      pendingReasons,
      ciState,
      failingChecks: [],
      conflicting: false,
      mergeable,
      reviewDecision,
      shipflowReview,
      currentHeadSha: currentHeadSha ?? input.targetHead,
      ...warning ? { warning } : {}
    };
  }
  return {
    status: "clean",
    done: true,
    needsFix: false,
    action: "none",
    verdict: shipflowReview?.verdict ?? "clean",
    reasons: [],
    pendingReasons: [],
    ciState,
    failingChecks: [],
    conflicting: false,
    mergeable,
    reviewDecision,
    shipflowReview,
    currentHeadSha: currentHeadSha ?? input.targetHead,
    ...warning ? { warning } : {}
  };
}

// src/commands/pr.ts
init_shipflow_contract_data();
init_sh();
init_pr_state();
init_helpers();
init_provenance();
init_project();
var LINT_MODES = ["warn", "strict"];
function claimLoopReview(ctx, number, body) {
  return ctx.client.reviewClaim(ctx.creds.org, ctx.project.projectId, number, { ...body, agent: "shipflow-loop" });
}
function lintNearMissDeviationHeadings(body) {
  const hits = findNearMissDeviationHeadings(body);
  if (hits.length === 0)
    return [];
  const quoted = hits.map((h) => `\`${h}\``).join(", ");
  return [
    `body has near-miss Deviations heading(s) ${quoted} — retitle to a canonical \`${DEVIATIONS_HEADING_ALIASES[0]}\` heading (any level) or drop the section; a near-miss does not feed the intent gate and is not rewritten`
  ];
}
var APPROVED_LABEL = SHIPFLOW_CONTRACT.labels.names.shipflowApproved;
var REPORTER_REVIEW_LABEL = SHIPFLOW_CONTRACT.labels.names.needsReporterReview;
function evalIntentGate(repo, number, prView, reads = {}) {
  const hasLabel = (prView.labels ?? []).some((l) => l.name === REPORTER_REVIEW_LABEL);
  const mode = (reads.mode ?? resolveIntentGateMode)();
  const signal = mode === "trusted" ? hasExplicitInterpretationSignal(prView.body ?? "") : hasInterpretationSignal(prView.body ?? "");
  let everCleared = false;
  if (signal && !hasLabel) {
    try {
      const evidence = (reads.clearance ?? (() => ghIntentGateClearance(repo, number, REPORTER_REVIEW_LABEL)))();
      everCleared = intentGateEverCleared(evidence);
    } catch {
      everCleared = false;
    }
  }
  const facts = { signal, hasLabel, everCleared };
  return evaluatedIntentGate(facts);
}
function evaluatedIntentGate(facts) {
  return {
    ...intentGate(facts),
    blockedBy: facts.hasLabel ? "label" : intentGateBlockedBy(facts)
  };
}
var FRESH_PROBE_BACKOFF_MS = 3000;
async function freshProbeIntentGate(first, reads) {
  if (!first.applyLabel)
    return first;
  await reads.sleep(FRESH_PROBE_BACKOFF_MS);
  let hasLabel = false;
  try {
    hasLabel = reads.hasLabel();
  } catch {
    hasLabel = false;
  }
  let everCleared = false;
  try {
    everCleared = intentGateEverCleared(reads.clearance());
  } catch {
    everCleared = false;
  }
  const facts = { signal: true, hasLabel, everCleared };
  return evaluatedIntentGate(facts);
}
var liveIntentGateFreshReads = (repo, number) => ({
  hasLabel: () => (ghPRView(repo, number).labels ?? []).some((l) => l.name === REPORTER_REVIEW_LABEL),
  clearance: () => ghIntentGateClearance(repo, number, REPORTER_REVIEW_LABEL),
  sleep: (ms) => new Promise((r) => setTimeout(r, ms))
});
function tsvCol2ToCheck(raw) {
  const s = raw.trim().toLowerCase();
  if (!s || s === "skipping" || s === "skipped" || s === "-")
    return { conclusion: "SKIPPED" };
  if (s === "neutral")
    return { conclusion: "NEUTRAL" };
  if (s === "pass" || s === "success")
    return { conclusion: "SUCCESS" };
  if (s === "fail" || s === "failure")
    return { conclusion: "FAILURE" };
  if (s === "error")
    return { conclusion: "ERROR" };
  if (s === "cancelled" || s === "canceled")
    return { conclusion: "CANCELLED" };
  if (s === "timed_out")
    return { conclusion: "TIMED_OUT" };
  if (s === "action_required")
    return { conclusion: "ACTION_REQUIRED" };
  return { status: "IN_PROGRESS" };
}
function classifyChecks(lines) {
  const state = ciStateOf(lines.map((l) => tsvCol2ToCheck(l.split("\t")[1] ?? "")));
  if (state === "failing")
    return "fail";
  if (state === "passing")
    return "pass";
  return "pending";
}
function renderPrNoteBody(body, reworkFrom) {
  const parts = [body, "", SHIPFLOW_CONTRACT.markers.loop];
  if (reworkFrom)
    parts.push(renderReworkFromMarker(reworkFrom));
  return parts.join(`
`);
}
var LOOP_REVIEWED_MARKER2 = SHIPFLOW_CONTRACT.markers.loopReviewed;
function renderLoopReviewedMarker(head, patch) {
  return `<!-- shipflow:loop-reviewed head:${head} patch:${patch} -->`;
}
function stampLoopReview(body, seen) {
  const marker = SHIPFLOW_CONTRACT.markers.loopReview;
  let out = body.includes(marker) ? body : `${body.replace(/\s+$/, "")}

${marker}`;
  if (seen?.head && seen?.patch) {
    const line = renderLoopReviewedMarker(seen.head, seen.patch);
    if (!out.includes(LOOP_REVIEWED_MARKER2))
      out = `${out.replace(/\s+$/, "")}
${line}`;
  }
  return out;
}
function renderIntentGateNotice(opts) {
  const blockedBy = opts?.blockedBy ?? (opts?.hasLabel === false ? "signal" : "label");
  const tokens = SHIPFLOW_CONTRACT.intentGate.confirmationTokens.map((t) => `\`${t}\``).join(", ");
  return [
    `${INTENT_GATE_NOTICE_HEADLINE} (\`${REPORTER_REVIEW_LABEL}\`)`,
    "",
    "This PR's body carries an interpretation or deviation nobody has confirmed, so ShipFlow will not auto-merge it.",
    "",
    "| To do this | Reply with |",
    "| --- | --- |",
    `| **Release the gate** | a reply that is ONLY one of: ${tokens} — and nothing else |`,
    "| **Correct the reading** | anything else — the gate STAYS on and the loop reworks the PR |",
    "| **Approve with a caveat** | also leaves the gate ON: `yes but …` is a correction, not consent |",
    "| **Say thanks / add a note** | send it as a SEPARATE comment — a token with anything under it does not release |",
    `| **Override by hand** | ${INTENT_GATE_OVERRIDE_DETAIL[blockedBy]} |`,
    "",
    `${SHIPFLOW_CONTRACT.intentGate.releaseHint}`,
    "",
    SHIPFLOW_CONTRACT.markers.loop
  ].join(`
`);
}
var GATE_ARM_BLOCKER = "intent gate could not be armed";
function armIntentGate(repo, number, gate, w) {
  const applyLabel = gate.applyLabel;
  let applyNotice = applyLabel;
  let lookupFailure = "";
  if (!applyLabel && gate.blocked) {
    try {
      applyNotice = !w.noticePosted(repo, number);
    } catch (e) {
      applyNotice = false;
      lookupFailure = `notice lookup: ${e instanceof Error ? e.message : String(e)} — notice presence unverified, not re-posted (retried next pass)`;
    }
  }
  if (!applyLabel && !applyNotice) {
    return lookupFailure ? { attempted: true, armed: false, blockers: [GATE_ARM_BLOCKER], gateArmError: lookupFailure } : { attempted: false, armed: true, blockers: [] };
  }
  const failures = [];
  const guard = (what, fn) => {
    try {
      fn();
      return true;
    } catch (e) {
      failures.push(`${what}: ${e instanceof Error ? e.message : String(e)}`);
      return false;
    }
  };
  let labelOnIssue = true;
  if (applyLabel) {
    guard("ensure label", () => w.ensureLabel(repo, number));
    labelOnIssue = guard("add label", () => w.addLabel(repo, number));
  }
  let noticeOk = !applyNotice;
  if (applyNotice) {
    if (labelOnIssue)
      noticeOk = guard("post notice", () => w.postNotice(repo, number));
    else
      failures.push("post notice: deferred — label not applied, so a confirmation reply would be ignored");
  }
  const armed = labelOnIssue && noticeOk;
  if (armed)
    return { attempted: true, armed: true, blockers: [] };
  return {
    attempted: true,
    armed: false,
    blockers: [GATE_ARM_BLOCKER],
    gateArmError: failures.join("; ")
  };
}
function hasIntentGateNotice(comments) {
  return comments.some((c) => c.viewerDidAuthor && c.body.includes(INTENT_GATE_NOTICE_HEADLINE));
}
var liveIntentGateWriters = {
  ensureLabel: (repo) => ghEnsureLabel(repo, REPORTER_REVIEW_LABEL, labelColorFor(REPORTER_REVIEW_LABEL), "An unconfirmed worker interpretation/deviation awaiting the issue reporter's confirmation"),
  addLabel: (repo, number) => ghIssueAddLabels(repo, number, [REPORTER_REVIEW_LABEL]),
  postNotice: (repo, number) => ghIssueComment(repo, number, renderIntentGateNotice()),
  noticePosted: (repo, number) => hasIntentGateNotice(ghIssueComments(repo, number))
};
var SCAN_EXIT = 9;
function isExecutableInstructionPath(lower) {
  return lower === "claude.md" || lower.endsWith("/claude.md") || lower === "agents.md" || lower.endsWith("/agents.md") || lower.startsWith("skills/") || lower.includes("/skills/") || lower.includes(".claude/commands/") || lower.includes(".claude/agents/") || lower === ".github/copilot-instructions.md" || lower.endsWith("/.github/copilot-instructions.md");
}
function isDocsPath(p) {
  const lower = p.toLowerCase();
  if (isExecutableInstructionPath(lower))
    return false;
  if (lower.endsWith(".md"))
    return true;
  return lower.endsWith(".html") && p.startsWith("docs/");
}
function isDocsOnlyChange(paths) {
  return paths.length > 0 && paths.every(isDocsPath);
}
function evaluateScanAttestation(i) {
  const base = { files: i.attested, expected: i.expected, degraded: [] };
  if (!i.approving)
    return { ...base, ok: true, verdict: "not-required", reason: "" };
  if (i.reportExists === false) {
    return { ...base, ok: false, verdict: "no-report", reason: "--scan-report names nothing readable (missing, empty, or not a regular file) — an unreadable report is not proof a scan ran" };
  }
  if (i.attestedDigest && i.actualDigest && i.attestedDigest !== i.actualDigest) {
    return { ...base, ok: false, verdict: "digest-mismatch", reason: `--scan-digest ${i.attestedDigest.slice(0, 12)}… is not this PR's diff (GitHub serves ${i.actualDigest.slice(0, 12)}…) — the scan read other bytes, or the PR moved after the capture; re-capture with \`pr diff\` and re-scan` };
  }
  if (isDocsOnlyChange(i.paths))
    return { ...base, ok: true, verdict: "not-required", reason: "" };
  if (i.attested === null) {
    return { ...base, ok: false, verdict: "missing", reason: "no --scan-files attestation — an approval must state how many files the security scan read" };
  }
  if (i.attested === 0) {
    return { ...base, ok: false, verdict: "zero", reason: "the security scan read 0 files — an empty capture cannot produce a CLEAN verdict (capture the diff with `pr diff <n> --out <path>` and scan THAT file)" };
  }
  if (i.expected === null) {
    return {
      ...base,
      ok: false,
      verdict: "undetermined",
      reason: `GitHub's changed-file count could not be read, so the attestation of ${i.attested} file(s) could not be verified — a gate that could not run is --verdict blocked, never a footnote`,
      degraded: [GITHUB_REST_DEP]
    };
  }
  if (i.attested !== i.expected) {
    return { ...base, ok: false, verdict: "mismatch", reason: `scan attestation mismatch — attested ${i.attested} file(s), GitHub reports ${i.expected} changed file(s); the scan did not read this PR's diff` };
  }
  if (i.reportExists == null) {
    return { ...base, ok: false, verdict: "no-report", reason: "no --scan-report — an approval must carry the scan's written findings (write them to a file, then pass it)" };
  }
  if (!i.attestedDigest) {
    return { ...base, ok: false, verdict: "no-digest", reason: "no --scan-digest — the file count alone is copyable off GitHub without opening a diff; pass the `sha256=` that `pr diff` printed for the capture you scanned" };
  }
  if (i.actualDigest === null) {
    return {
      ...base,
      ok: false,
      verdict: "undetermined",
      reason: "this PR's diff could not be re-read, so --scan-digest could not be checked — a gate that could not run is --verdict blocked, never a footnote",
      degraded: [GITHUB_REST_DEP]
    };
  }
  return { ...base, ok: true, verdict: "verified", reason: "" };
}
function stripScanLines(text2) {
  const isScanLine = (l) => {
    const t = l.trim();
    return t.startsWith("\uD83D\uDD0D Security scan:") || t.startsWith("Security scan:") || t.startsWith("⛔ Security scan attestation");
  };
  return text2.split(`
`).filter((l) => !isScanLine(l)).join(`
`).replace(/\n{3,}/g, `

`).trim();
}
function scanAttestationLine(a, reportPath, digest) {
  const hidden = [];
  if (reportPath)
    hidden.push(`report: ${reportPath}`);
  if (digest && digest.length > 12)
    hidden.push(`sha256: ${digest}`);
  const report = hidden.length ? ` <!-- ${hidden.join(" · ")} -->` : "";
  const bound = digest ? ` · diff sha256 \`${digest.slice(0, 12)}\`` : "";
  if (a.verdict === "not-required" && a.files !== null) {
    const census = a.expected === null ? " (GitHub's changed-file count could not be read)" : `, GitHub reports ${a.expected} changed`;
    return `\uD83D\uDD0D Security scan: **${a.files} file(s) scanned**${census} — recorded (not an approval, so the digest was not cross-checked)${bound}.${report}`;
  }
  if (a.verdict === "not-required")
    return `\uD83D\uDD0D Security scan: not required — no scan gate applies to this change (docs-only, or no approval recorded).`;
  if (a.ok)
    return `\uD83D\uDD0D Security scan: **${a.files} file(s) scanned**, GitHub reports ${a.expected} changed — attestation VERIFIED${bound}.${report}`;
  return `⛔ Security scan attestation FAILED (${a.verdict}): ${a.reason}${report}`;
}
function recordsScanLine(a, approving) {
  return approving || a.files !== null;
}
function parseScanFiles(raw) {
  if (raw === undefined)
    return null;
  const n = Number.parseInt(String(raw).trim(), 10);
  return Number.isFinite(n) && n >= 0 && String(n) === String(raw).trim() ? n : null;
}
function diffDigest(diff) {
  return createHash3("sha256").update(diff, "utf8").digest("hex");
}
function scanReportUsable(path) {
  if (path === undefined)
    return null;
  try {
    const st = statSync2(path);
    return st.isFile() && st.size > 0;
  } catch {
    return false;
  }
}
function prDiffDigestOrNull(repo, number) {
  try {
    return diffDigest(ghPRDiffText(repo, number));
  } catch {
    return null;
  }
}
function writeCapture(path, diff) {
  const st = lstatSync(path, { throwIfNoEntry: false });
  if (st && !st.isFile()) {
    throw new Error(`refusing to write the diff capture to ${path}: it exists and is not a regular file (symlink or directory) — pick another --out path`);
  }
  if (st)
    rmSync(path, { force: true });
  const fd = openSync(path, "wx", 384);
  try {
    writeFileSync3(fd, diff);
  } finally {
    closeSync(fd);
  }
}
function changedFilesOrNull(repo, number) {
  try {
    return { paths: ghPRChangedFiles(repo, number), unavailable: false };
  } catch (e) {
    console.warn(changedFilesUnavailableWarning(flattenCause(e)));
    return { paths: [], unavailable: true };
  }
}
function countDiffFiles(diff) {
  return (diff.match(/^diff --git /gm) ?? []).length;
}
function countDiffLines(diff) {
  if (diff === "")
    return 0;
  return diff.endsWith(`
`) ? diff.split(`
`).length - 1 : diff.split(`
`).length;
}
function unresolvedThreadsOrBlock(repo, number) {
  try {
    const all = ghReviewThreads(repo, number);
    return {
      count: reviewThreadCensus(all, "").unresolvedThreads,
      unavailable: false,
      settleReviews: all.map((t) => ({ author: t.author, submittedAt: t.submittedAt }))
    };
  } catch {
    return { count: 0, unavailable: true };
  }
}
function lastHeadAtOrBlock(repo, number) {
  try {
    return { lastHeadAt: ghPRLastHeadAt(repo, number), unavailable: false };
  } catch {
    return { lastHeadAt: null, unavailable: true };
  }
}
function readRiskGate(repo, number, prView, headSha, opts = {}) {
  const roles = new Map;
  const refs = [headSha, prView.baseRefName].filter((r) => !!r);
  const reads = {
    changedFiles: () => ghPRChangedFiles(repo, number),
    policyTexts: () => ghBlobTexts(repo, refs.flatMap((ref) => REVIEW_POLICY_FILES.map((f) => `${ref}:${f}`))),
    reviews: () => ghPRReviewVerdicts(repo, number),
    role: (login) => {
      const key = login.toLowerCase();
      const cached = roles.get(key);
      if (cached)
        return cached;
      const role = ghCollaboratorRole(repo, login);
      roles.set(key, role);
      return role;
    }
  };
  return evaluateRiskGate({ author: prView.author?.login, labels: (prView.labels ?? []).map((l) => l.name), headSha }, reads, opts);
}
var defaultReviewSettleSleep = (ms) => new Promise((r) => setTimeout(r, ms));
var reviewSettleSleep = defaultReviewSettleSleep;
function isSettleBlocker(b) {
  return b === REVIEW_SETTLE_BLOCKER || b === REVIEW_SETTLE_UNAVAILABLE;
}
function allReadySweepExit(evaluated, merged) {
  return evaluated > 0 && merged === 0 ? 5 : 0;
}
function allReadySweepLine(evaluated, merged) {
  const body = `merged ${merged}/${evaluated} ready PR(s) oldest-first`;
  return merged < evaluated ? body : `✅ ${body}`;
}
async function releaseClaimsAfterAutomerge(ctx, repo, prNumber, prView) {
  const closed = linkedIssueNumbers(prView);
  for (const n of closed) {
    await signalBestEffort(ctx, "issues", n, "release-claim", { repo, reason: `merged via PR #${prNumber}` });
  }
  return closed;
}
async function automergeOnce(ctx, repo, number, opts) {
  const policy = (opts.policy?.trim() || undefined) ?? resolveMergePolicy();
  const staleHours = resolveStalePrHours();
  const me = ghCurrentLogin();
  const prView = ghPRView(repo, number);
  const threads = unresolvedThreadsOrBlock(repo, number);
  const unresolvedThreads = threads.count;
  const gate = await freshProbeIntentGate(evalIntentGate(repo, number, prView), liveIntentGateFreshReads(repo, number));
  const freshness = ghPRFreshness(repo, prView);
  const lastHead = lastHeadAtOrBlock(repo, number);
  const nowMs = Date.now();
  const lastHeadAt = lastHead.unavailable ? null : lastHead.lastHeadAt;
  const settleReviews = threads.settleReviews ?? [];
  const headSha = commitSha(prView.headRefOid);
  const risk = readRiskGate(repo, number, prView, headSha);
  const riskTier = risk.tier;
  const riskReason = risk.reason;
  const trustedAppSlug = resolveIntentGateAuditAuthorSlug().slug;
  const decide = (head, at) => mergeDecision(prView, me, {
    policy,
    requireCi: resolveRequireCi(),
    staleHours,
    unresolvedThreads,
    intentBlocked: gate.blocked,
    intentBlockedBy: gate.blockedBy,
    behindBy: freshness.behindBy,
    freshnessUnresolvable: freshness.unresolvable,
    lastHeadAt: head,
    nowMs: at,
    settleReviews,
    headSha,
    risk,
    trustedAppSlug
  });
  const decision = decide(lastHeadAt, nowMs);
  const blockers = threads.unavailable ? ["review threads unavailable", ...decision.blockers] : decision.blockers;
  const wouldMerge = decision.wouldMerge && !threads.unavailable;
  const otherWouldMerge = !threads.unavailable && decision.blockers.every(isSettleBlocker);
  if (!wouldMerge) {
    const settle = lastHeadAt ? reviewSettle({ lastHeadAt, nowMs, reviews: [...prView.reviews ?? [], ...settleReviews], me }) : { settled: false, remainingMs: 0 };
    if (otherWouldMerge && lastHeadAt && settle.remainingMs > 0 && !settle.settled) {
      await reviewSettleSleep(Math.min(settle.remainingMs, REVIEW_SETTLE_MS));
      const again = lastHeadAtOrBlock(repo, number);
      const retry = decide(again.unavailable ? null : again.lastHeadAt, Date.now());
      if (!retry.wouldMerge) {
        const retryBlockers = threads.unavailable ? ["review threads unavailable", ...retry.blockers] : retry.blockers;
        const arm = armIntentGate(repo, number, gate, liveIntentGateWriters);
        const allBlockers = [...retryBlockers, ...arm.blockers];
        if (!arm.armed) {
          console.error(`❌ ${GATE_ARM_BLOCKER} — the reporter is not confirmed to have been asked: ${arm.gateArmError}`);
        }
        return {
          number,
          merged: false,
          policy,
          riskTier,
          riskReason,
          blockers: allBlockers,
          ...arm.attempted ? { gateArmed: arm.armed } : {},
          ...arm.gateArmError ? { gateArmError: arm.gateArmError } : {},
          ...retry.unsatisfiable ? { unsatisfiable: true } : {}
        };
      }
    } else {
      const arm = armIntentGate(repo, number, gate, liveIntentGateWriters);
      const allBlockers = [...blockers, ...arm.blockers];
      if (!arm.armed) {
        console.error(`❌ ${GATE_ARM_BLOCKER} — the reporter is not confirmed to have been asked: ${arm.gateArmError}`);
      }
      const riskNotice = risk.blocker && headSha && risk.tier !== "unknown" && allBlockers.length === 1 && allBlockers[0] === risk.blocker ? postRiskGateNotice(number, risk, headSha, {
        comments: () => ghIssueComments(repo, number),
        post: (body) => ghIssueComment(repo, number, body)
      }) : undefined;
      return {
        number,
        merged: false,
        policy,
        riskTier,
        riskReason,
        blockers: allBlockers,
        ...riskNotice ? { riskNotice } : {},
        ...arm.attempted ? { gateArmed: arm.armed } : {},
        ...arm.gateArmError ? { gateArmError: arm.gateArmError } : {},
        ...decision.unsatisfiable ? { unsatisfiable: true } : {}
      };
    }
  }
  if (risk.blocker)
    return { number, merged: false, policy, riskTier, riskReason, blockers: [risk.blocker] };
  const preMerge = unresolvedThreadsOrBlock(repo, number);
  if (preMerge.count > 0 || preMerge.unavailable) {
    const late = preMerge.unavailable ? ["review threads unavailable"] : [`${preMerge.count} unresolved review thread(s) — address + resolve them first`];
    const arm = armIntentGate(repo, number, gate, liveIntentGateWriters);
    if (!arm.armed) {
      console.error(`❌ ${GATE_ARM_BLOCKER} — the reporter is not confirmed to have been asked: ${arm.gateArmError}`);
    }
    return {
      number,
      merged: false,
      policy,
      riskTier,
      riskReason,
      blockers: [...late, ...arm.blockers],
      ...arm.attempted ? { gateArmed: arm.armed } : {},
      ...arm.gateArmError ? { gateArmError: arm.gateArmError } : {}
    };
  }
  let result;
  try {
    result = ghPRMerge(repo, number, opts.mode ?? "squash", true, headSha ?? undefined);
  } catch (err) {
    if (isHeadCommitMismatch(err)) {
      const blocker = `head moved since gate evaluated ${err.expectedSha} — recheck next tick`;
      console.error(`⏸ PR #${number}: ${blocker}`);
      return { number, merged: false, policy, riskTier, riskReason, blockers: [blocker] };
    }
    throw err;
  }
  syncOrcaPrMerged({
    repo,
    prNumber: number,
    headBranch: result.headBranch
  });
  cleanupMergedLocalBranch(result.headBranch);
  await signalBestEffort(ctx, "prs", number, "merged", { repo, mergedSha: result.mergedSha }, "Merged but ShipFlow signal failed");
  const closed = await releaseClaimsAfterAutomerge(ctx, repo, number, prView);
  return { number, merged: true, mergedSha: result.mergedSha, policy, riskTier, riskReason, closedIssues: closed };
}
function registerPRCommand(program2) {
  const pr = program2.command("pr").description("Pull request actions");
  pr.command("create").description("Open a PR; appends a ShipFlow footer (project, issue link) to the body and signals ShipFlow").option("--issue <n>", "Issue number this PR closes (auto-detected from branch or branch config if omitted)").option("--no-issue", "Explicitly open this PR without a linked issue (escape hatch for trivial/chore PRs under --lint=strict)").option("--auto-relate", "Auto-match and link an unambiguous open issue when --issue is omitted (default follows config auto-relate-pr)").option("--no-auto-relate", "Disable automatic open-issue and related-PR matching during PR creation").option("--partial", "This PR is a partial slice: link the issue as 'Part of #N' (no closing keyword) so merging leaves the parent open").option("--title <title>", "PR title").option("--body <body>", "PR body (the ShipFlow footer is added after it)").option("--base <ref>", "Base branch").option("--draft", "Create as draft").option("--preview-url <url>", "Testing/preview site for this PR (relayed to the issue reporter)").option("--loop-review", "The ShipFlow loop reviews this PR itself: claim its review so the server's pr_review workflow skips it (see `pr review-claim`)").option("--allow-suspicious-email", "Skip the commit-email identity guard (not recommended)").addOption(new Option("--lint <mode>", "Prose lint on --body (issue #196): warn (print problems, proceed) or strict (exit 2, no PR). Anything else is REFUSED (exit 1, no PR) — never treated as warn (issue #648)").choices([...LINT_MODES]).default("warn")).option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const rawLint = opts.lint ?? "";
    if (!LINT_MODES.includes(rawLint)) {
      console.error(`Unknown lint mode "${opts.lint ?? ""}" — valid: ${LINT_MODES.join(", ")}. Nothing was created.`);
      process.exit(1);
    }
    if (!opts.allowSuspiciousEmail) {
      const bad = findSuspiciousEmails(branchAuthorEmails(), hostname3());
      if (bad.length) {
        console.error("Refusing to open a PR: commit author email(s) won't match a GitHub account (deployments will be blocked):");
        for (const b of bad)
          console.error(`  • ${b}`);
        console.error("Fix: renaiss-shipflow git-identity --fix   (sets a repo-local matched identity)");
        console.error("Then rewrite the offending commits: git commit --amend --reset-author --no-edit");
        console.error('  (several commits: git rebase --exec "git commit --amend --reset-author --no-edit" origin/<base>)');
        console.error("Bypass (not recommended): --allow-suspicious-email");
        process.exit(1);
      }
    }
    const flow = checkBusinessFlow(opts.body ?? "");
    const lintProblems = [
      ...lintMessageBody(opts.body ?? ""),
      ...lintBodyLength(opts.body ?? ""),
      ...lintNearMissDeviationHeadings(opts.body ?? ""),
      ...flow.missing ? [flow.missing] : []
    ];
    if (lintProblems.length) {
      if (opts.lint === "strict") {
        console.error("PR body failed prose lint — restructure it (or drop --lint=strict):");
        for (const p of lintProblems)
          console.error(`  • ${p}`);
        process.exit(2);
      }
      for (const p of lintProblems)
        console.warn(`⚠️  body lint: ${p}`);
    }
    for (const p of lintReadability(opts.body ?? "", "pr"))
      console.warn(`\uD83D\uDCA1 readability: ${p}`);
    if (flow.codeNames.length)
      console.warn(`\uD83D\uDCA1 business flow: ${formatBusinessFlowCodeNames(flow.codeNames)}`);
    const ctx = await loadCtx(program2);
    const branch = currentBranch();
    const allowNoIssue = opts.issue === false;
    const autoRelateEnabled = opts.autoRelate === true ? true : opts.autoRelate === false ? false : resolveAutoRelatePr();
    let explicitIssue;
    if (!allowNoIssue && typeof opts.issue === "string") {
      const rawIssue = opts.issue.trim();
      const parsed = /^\d+$/.test(rawIssue) ? parseInt(rawIssue, 10) : NaN;
      if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new UsageError(`Invalid --issue "${opts.issue}" — expected a positive integer issue number (e.g. --issue 102).`);
      }
      explicitIssue = parsed;
    }
    let issueNumber = allowNoIssue ? undefined : explicitIssue ?? detectIssueFromBranch(branch) ?? readBranchIssue(branch);
    let autoRelatedIssue = false;
    const autoRelateQuery = buildPrAutoRelateQuery(opts.title, opts.body);
    let autoRelateHint = "";
    if (!issueNumber && !allowNoIssue && autoRelateEnabled && autoRelateQuery) {
      try {
        const openIssues = ghIssueList(ctx.project.repoFullName, "open", DUPLICATE_SCAN_LIMIT);
        const me = ghCurrentLogin().toLowerCase();
        const claims = await ctx.client.listClaims(ctx.creds.org, ctx.project.projectId);
        const claimedByOther = new Set(claims.filter((c) => c.repo.toLowerCase() === ctx.project.repoFullName.toLowerCase() && (!me || c.actor.toLowerCase() !== me)).map((c) => c.issueNumber));
        const decision = pickAutoRelateIssue(autoRelateQuery, openIssues, { claimedByOther });
        if (decision.matched) {
          issueNumber = decision.matched.number;
          autoRelatedIssue = true;
          console.warn(`\uD83D\uDD17 Auto-related PR to #${issueNumber} — ${decision.matched.title} (${decision.reason}, score ${decision.matched.score.toFixed(2)})`);
        } else if (decision.candidates.length > 0) {
          const top = decision.candidates.slice(0, 3).map((c) => `#${c.number} (${c.score.toFixed(2)}) ${c.title}`).join(" · ");
          autoRelateHint = decision.reason === "claimed-by-other" ? `Top match #${decision.candidates[0].number} is claimed by someone else (${top}) — coordinate or pass --issue <n> explicitly.` : `Closest open issue(s): ${top} — pass --issue <n> to link one.`;
        }
      } catch (e) {
        console.warn(`⚠️  Auto-relate skipped (could not verify open issues/claims): ${flattenCause(e)}`);
      }
    }
    const baseRef = opts.base ? refExists(opts.base) ? opts.base : refExists(`origin/${opts.base}`) ? `origin/${opts.base}` : null : originHeadRef() ?? defaultBranchRef();
    const changed = baseRef ? changedPaths(baseRef) : { paths: [], ok: false, cmd: "" };
    if (!issueNumber) {
      if (changed.ok && hasVisibleSurface(changed.paths)) {
        const msg = unlinkedVisibleSurfaceWarning(branch);
        if (opts.lint === "strict" && !allowNoIssue) {
          console.error(msg);
          if (autoRelateHint)
            console.error(`\uD83D\uDCA1 ${autoRelateHint}`);
          process.exit(2);
        }
        console.warn(msg);
        if (autoRelateHint)
          console.warn(`\uD83D\uDCA1 ${autoRelateHint}`);
      } else {
        if (opts.lint === "strict" && !allowNoIssue) {
          console.error(unlinkedPrStrictError(branch));
          if (autoRelateHint)
            console.error(`\uD83D\uDCA1 ${autoRelateHint}`);
          process.exit(2);
        }
        console.warn(unlinkedPrWarning(branch));
        if (autoRelateHint)
          console.warn(`\uD83D\uDCA1 ${autoRelateHint}`);
      }
    }
    if (autoRelateEnabled) {
      try {
        const openPrs = ghPRListMatchable(ctx.project.repoFullName, 100);
        const relatedPrs = matchOpenPRs(autoRelateQuery, openPrs, {
          limit: 3,
          minScore: 0.55,
          branch,
          issueNumbers: issueNumber ? [issueNumber] : []
        });
        if (relatedPrs.length > 0) {
          const summary = relatedPrs.map((p) => `#${p.number} [${p.matchReason}] (${p.branch}) ${p.title}`).join(" · ");
          console.warn(`⚠️  Related open PR(s) in ${ctx.project.repoFullName}: ${summary}`);
        }
      } catch (e) {
        console.warn(`⚠️  Could not scan related open PRs: ${flattenCause(e)}`);
      }
    }
    const linkMode = opts.partial ? "part-of" : "closes";
    const footer = buildShipFlowFooter(ctx.project.projectName, issueNumber, linkMode);
    const authored = (opts.body ?? "").trimEnd();
    const body = authored ? `${authored}

${footer}` : footer;
    const created = ghPRCreate({ repo: ctx.project.repoFullName, body, title: opts.title, base: opts.base, head: branch, draft: opts.draft });
    if (autoRelatedIssue && issueNumber) {
      recordBranchIssue(issueNumber, branch);
    }
    const headSha = execSync6("git rev-parse HEAD").toString().trim();
    if (opts.loopReview) {
      try {
        await claimLoopReview(ctx, created.number, { repo: ctx.project.repoFullName, headSha });
      } catch (e) {
        console.warn(`PR opened but the loop review claim failed, so the server will review it too: ${flattenCause(e)}`);
      }
    }
    await signalBestEffort(ctx, "prs", created.number, "opened", {
      repo: ctx.project.repoFullName,
      branch,
      headSha,
      issueRefs: issueNumber ? [issueNumber] : [],
      previewUrl: opts.previewUrl ?? ""
    }, "PR opened but ShipFlow signal failed");
    syncOrcaPrOpened({
      repo: ctx.project.repoFullName,
      prNumber: created.number,
      prUrl: created.url,
      issueNumber: issueNumber && Number.isInteger(issueNumber) && issueNumber > 0 ? issueNumber : undefined
    });
    emit(opts, created, () => console.log(created.url));
    const surface = !changed.ok ? "unknown" : hasVisibleSurface(changed.paths) ? "visible" : "none";
    console.warn(evidenceReminder(created.number, issueNumber || undefined, surface));
    if (!opts.loopReview && !opts.draft && resolveAutoFix()) {
      console.warn(`\uD83D\uDCA1 monitor: watch CI, conflicts, and reviews and auto-fix findings: renaiss-shipflow pr monitor ${created.number} --full --json`);
    }
  }));
  pr.command("merge <number>").description("Merge a PR; signals ShipFlow (no downstream cascade)").option("--mode <mode>", "squash | merge | rebase", "squash").option("--keep-branch", "Don't delete the head branch").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const prView = ghPRView(repo, number);
    const gate = evalIntentGate(repo, number, prView);
    if (gate.applyLabel) {
      armIntentGate(repo, number, gate, liveIntentGateWriters);
    }
    if (gate.blocked) {
      const blockers = [
        gate.blockedBy ? `${INTENT_BLOCKER} (${INTENT_BLOCKED_BY_DETAIL[gate.blockedBy]})` : INTENT_BLOCKER
      ];
      emit(opts, { number, merged: false, blockers }, () => console.error(`⛔ Not merging PR #${number}: ${blockers[0]}`));
      process.exit(5);
    }
    const risk = readRiskGate(repo, number, prView, commitSha(prView.headRefOid), { approvalsForLow: true });
    const humanApproved = humanApprovalMet(risk);
    if (risk.blocker)
      console.error(`⚠️  ${risk.blocker} — merging anyway because a person ran pr merge.`);
    const mergeHead = commitSha(prView.headRefOid);
    let result;
    try {
      result = ghPRMerge(repo, number, opts.mode, !opts.keepBranch, mergeHead ?? undefined);
    } catch (err) {
      if (isHeadCommitMismatch(err)) {
        const blockers = [`head moved since gate evaluated ${err.expectedSha} — recheck next tick`];
        emit(opts, { number, merged: false, blockers }, () => console.error(`⏸ Not merging PR #${number}: ${blockers[0]}`));
        process.exit(5);
      }
      throw err;
    }
    syncOrcaPrMerged({
      repo,
      prNumber: number,
      headBranch: result.headBranch
    });
    if (!opts.keepBranch)
      cleanupMergedLocalBranch(result.headBranch);
    const signalOk = await signalBestEffort(ctx, "prs", number, "merged", {
      repo,
      mergedSha: result.mergedSha
    }, "Merged but ShipFlow signal failed");
    emit(opts, { number, merged: true, mergedSha: result.mergedSha, mode: opts.mode, signalOk, riskTier: risk.tier, riskReason: risk.reason, humanApproved }, () => console.log(`merged: ${result.mergedSha} · risk ${risk.reason}`));
  }));
  pr.command("ready <number>").description("Report whether a PR is mergeable under the active merge policy (read-only — used by the loop)").option("--policy <p>", `Override merge policy — one of: ${MERGE_POLICIES.join(" | ")}. Anything else is REFUSED (exit 1) — never narrowed to a policy you did not ask for (issue #669)`).option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const rawPolicy = opts.policy?.trim();
    if (rawPolicy !== undefined && !MERGE_POLICIES.includes(rawPolicy)) {
      const msg = `Unknown merge policy "${opts.policy}" — valid: ${MERGE_POLICIES.join(", ")}. Nothing was evaluated. Omit --policy to use the configured policy.`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const policy = rawPolicy ?? resolveMergePolicy();
    const staleHours = resolveStalePrHours();
    const me = ghCurrentLogin();
    const prView = ghPRView(repo, number);
    const threads = unresolvedThreadsOrBlock(repo, number);
    const unresolvedThreads = threads.count;
    const gate = evalIntentGate(repo, number, prView);
    const headSha = commitSha(prView.headRefOid);
    const approvedSha = approvedHeadSha(prView.comments);
    const cl = classifyPR(prView, me, {
      staleHours,
      unresolvedThreads,
      intentBlocked: gate.blocked,
      headSha,
      trustedAppSlug: resolveIntentGateAuditAuthorSlug().slug
    });
    const freshness = ghPRFreshness(repo, prView);
    const lastHead = lastHeadAtOrBlock(repo, number);
    const risk = readRiskGate(repo, number, prView, headSha);
    const decision = mergeDecision(prView, me, { policy, requireCi: resolveRequireCi(), staleHours, unresolvedThreads, intentBlocked: gate.blocked, intentBlockedBy: gate.blockedBy, behindBy: freshness.behindBy, freshnessUnresolvable: freshness.unresolvable, lastHeadAt: lastHead.unavailable ? null : lastHead.lastHeadAt, settleReviews: threads.settleReviews ?? [], headSha, risk, trustedAppSlug: resolveIntentGateAuditAuthorSlug().slug });
    const blockers = threads.unavailable ? ["review threads unavailable", ...decision.blockers] : decision.blockers;
    const wouldMerge = decision.wouldMerge && !threads.unavailable;
    const out = {
      number,
      state: cl.state,
      ciState: cl.ciState,
      approved: cl.approved,
      unresolvedThreads,
      ageHours: Math.round(cl.ageHours),
      policy,
      wouldMerge,
      blockers,
      approvedSha,
      headSha,
      riskTier: risk.tier,
      riskReason: risk.reason
    };
    emit(opts, out, () => {
      console.log(`PR #${number}: ${wouldMerge ? "✅ READY TO MERGE" : "⏸️  NOT READY"} · ${cl.state} · ci=${cl.ciState} · approved=${cl.approved} · policy=${policy} · risk ${risk.reason}`);
      for (const b of blockers)
        console.log(`  [ ] ${b}`);
    }, { pretty: true });
  }));
  pr.command("automerge [number]").description("Merge a PR only if policy + CI + approval allow it; otherwise no-op and exit 5. The loop's safe auto-merge. --all-ready evaluates every own open PR OLDEST-FIRST in one sweep (issue #608 — merging first minimizes freshness-rebase rounds).").option("--all-ready", "Sweep all own open PRs oldest-first instead of one number").option("--policy <p>", `Override merge policy — one of: ${MERGE_POLICIES.join(" | ")}. Anything else is REFUSED (exit 1, nothing merged) — never narrowed to a policy you did not ask for (issue #669)`).option("--mode <mode>", "squash | merge | rebase", "squash").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const rawPolicy = opts.policy?.trim();
    if (rawPolicy !== undefined && !MERGE_POLICIES.includes(rawPolicy)) {
      const msg = `Unknown merge policy "${opts.policy}" — valid: ${MERGE_POLICIES.join(", ")}. Nothing was merged. Omit --policy to use the configured policy.`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    if (rawPolicy !== undefined)
      opts.policy = rawPolicy;
    const ctx = await loadCtx(program2);
    if (!numberStr && !opts.allReady) {
      const msg = "pr automerge needs a PR number or --all-ready";
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    if (opts.allReady) {
      const repoAll = opts.repo ?? ctx.project.repoFullName;
      const meAll = resolveMeLogin("pr automerge --all-ready");
      const mine = ghOwnOpenPRs(repoAll, meAll).filter((p) => !p.isDraft);
      const results = [];
      for (const { number: n } of mine.sort((a, b) => a.number - b.number)) {
        try {
          const r2 = await automergeOnce(ctx, repoAll, n, opts);
          results.push(r2);
        } catch (e) {
          results.push({ number: n, merged: false, error: String(e.message ?? e).split(`
`)[0] });
        }
      }
      const merged = results.filter((r2) => r2.merged).length;
      const evaluated = results.length;
      emit(opts, { allReady: true, evaluated, merged, results }, () => console.log(allReadySweepLine(evaluated, merged)), { pretty: true });
      if (allReadySweepExit(evaluated, merged) !== 0)
        process.exit(5);
      return;
    }
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const r = await automergeOnce(ctx, repo, number, opts);
    if (!r.merged) {
      emit(opts, r, () => {
        console.log(`⏸️  PR #${number} not auto-merged (risk ${r.riskReason}) — still blocked on:`);
        for (const b of r.blockers ?? [])
          console.log(`  [ ] ${b}`);
        if (r.unsatisfiable)
          console.log("  ⚠️  This blocker cannot clear by waiting — escalate for a human decision.");
      });
      process.exit(5);
    }
    emit(opts, r, () => console.log(`✅ Merged PR #${number} (${r.mergedSha}) under policy=${r.policy} · risk ${r.riskReason}${(r.closedIssues ?? []).length ? ` — closes #${(r.closedIssues ?? []).join(", #")}` : ""}.`));
  }));
  pr.command("sync <number>").description("Rebase the PR's branch onto its (moved) base; aborts cleanly on conflict (or leaves it in progress with --keep-conflicts) so the loop can resolve or escalate. Run on the PR's checked-out branch.").option("--repo <fullname>", "Override target repo").option("--no-push", "Don't force-with-lease push after a clean rebase").option("--keep-conflicts", "On conflict, leave the rebase in progress and list the conflicted files instead of aborting — the agentic-resolution entry point (issue #393)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const prView = ghPRView(repo, number);
    const base = prView.baseRefName;
    const head = prView.headRefName;
    if (!base) {
      console.error(`PR #${number} has no base branch.`);
      process.exit(1);
    }
    const guard = syncEntryGuard({
      rebase: rebaseInProgress(),
      currentBranch: execSync6("git rev-parse --abbrev-ref HEAD").toString().trim(),
      head,
      number,
      base: rebaseOnto() ?? `origin/${base}`,
      root: printedRoot()
    });
    if (!guard.ok) {
      console.error(guard.message);
      process.exit(1);
    }
    const beforeSha = localHeadSha();
    try {
      execSync6(`git fetch origin ${shellQuote(base)}`, { stdio: "ignore" });
    } catch (e) {
      throw new Error(`git fetch origin ${base} failed (network or remote issue): ${e.message}`);
    }
    let conflicted = false;
    try {
      execSync6(`git rebase ${shellQuote(`origin/${base}`)}`, { stdio: "pipe" });
    } catch {
      conflicted = true;
      if (!opts.keepConflicts) {
        try {
          execSync6("git rebase --abort", { stdio: "ignore" });
        } catch {}
      }
    }
    if (conflicted) {
      if (opts.keepConflicts) {
        const conflictedFiles = gitPaths("git diff --name-only --diff-filter=U").paths;
        emit(opts, { number, rebased: false, conflict: true, base, keptInProgress: true, conflictedFiles }, () => {
          console.log(`\uD83D\uDD00 PR #${number}: rebase onto ${base} conflicts — left IN PROGRESS for resolution.`);
          for (const f of conflictedFiles)
            console.log(`  [U] ${f}`);
          for (const l of resolutionRecipe(`origin/${base}`, printedRoot()))
            console.log(l);
        });
      } else {
        emit(opts, { number, rebased: false, conflict: true, base }, () => console.log(`\uD83D\uDD00 PR #${number}: rebase onto ${base} conflicts — aborted. Resolve manually or escalate.`));
      }
      process.exit(6);
    }
    const changed = changedPaths(`origin/${base}`);
    if (!changed.ok) {
      emit(opts, { number, rebased: true, conflict: false, base, pushed: false, enumerationFailed: [changed.cmd] }, () => {
        console.error(`⛔ PR #${number}: could not enumerate the files changed against ${base} — refusing to push.`);
        console.error(`  failed: ${changed.cmd}`);
        console.error(`The marker gate cannot certify a tree it could not read. Re-check with: ${recheckCommand(`origin/${base}`)}`);
      });
      process.exit(8);
    }
    const markers = scanConflictMarkers(changed.paths);
    if (markers.length) {
      emit(opts, { number, rebased: true, conflict: false, base, pushed: false, conflictMarkers: markers }, () => {
        console.error(`⛔ PR #${number}: rebase onto ${base} succeeded but ${markers.length} conflict marker(s) remain — refusing to push.`);
        for (const h of markers.slice(0, 20))
          console.error(`  ${h.path}:${h.line}: ${h.text.slice(0, 60)}`);
        console.error(`Remove the markers, re-run the tests, then push. Re-check with: ${recheckCommand(`origin/${base}`)}`);
      });
      process.exit(8);
    }
    let pushed = false;
    if (opts.push !== false) {
      try {
        execSync6("git push --force-with-lease", { stdio: "ignore" });
      } catch (e) {
        throw new Error(`git push --force-with-lease failed (network, or the remote moved — rebase again): ${e.message}`);
      }
      pushed = true;
    }
    const droppedApproval = dropApprovedLabelIfNeeded({ pushed, beforeSha, afterSha: localHeadSha() }, () => ghIssueRemoveLabel(repo, number, APPROVED_LABEL));
    emit(opts, { number, rebased: true, conflict: false, base, pushed, droppedApproval }, () => console.log(`\uD83D\uDD00 PR #${number}: rebased "${head}" onto ${base}${pushed ? " and pushed" : ""}${droppedApproval ? " — dropped shipflow-approved (head moved)" : ""}.`));
  }));
  pr.command("conflict-check").description("Fail if the working tree still has unmerged paths or leftover conflict markers — the gate to run BEFORE `git rebase --continue` and before any force-with-lease push (exit 8 = not clean). Local only, no network.").option("--base <ref>", "Also scan every file this branch changed against <ref> (e.g. origin/main) — additive, never a replacement. Omitted, the base is resolved automatically: the in-flight rebase's `onto`, else origin/HEAD, else the repo default branch. Every ref actually scanned is listed in the JSON `bases`").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const resolved = resolveScanBase({
      onto: rebaseOnto(),
      originHead: originHeadRef(),
      defaultBranch: defaultBranchRef(),
      explicit: opts.base
    });
    const baseRefs = Array.from(new Set([resolved?.base, opts.base].filter((b) => !!b)));
    const sources = [
      gitPaths("git diff --name-only --diff-filter=U"),
      gitPaths("git diff --name-only HEAD"),
      ...baseRefs.map((b) => gitPaths(`git diff --name-only ${shellQuote(b)}...HEAD`))
    ];
    const enumerationFailed = sources.filter((s) => !s.ok).map((s) => s.cmd);
    const unmerged = sources[0].paths;
    const paths = Array.from(new Set(sources.flatMap((s) => s.paths)));
    const markers = scanConflictMarkers(paths);
    const rebase = rebaseInProgress();
    const indeterminate = !resolved && paths.length === 0;
    const clean = !indeterminate && enumerationFailed.length === 0 && unmerged.length === 0 && markers.length === 0;
    const alsoScanned = baseRefs.filter((b) => b !== resolved?.base);
    const via = resolved ? ` vs ${resolved.base} (${resolved.source})${alsoScanned.length ? ` + ${alsoScanned.join(", ")}` : ""}` : "";
    emit(opts, {
      clean,
      indeterminate,
      unmerged,
      conflictMarkers: markers,
      rebaseInProgress: rebase,
      base: resolved?.base ?? null,
      baseSource: resolved?.source ?? null,
      bases: baseRefs,
      scanned: paths.length,
      enumerationFailed
    }, () => {
      if (clean) {
        console.log(`✅ No unmerged paths, no conflict markers (${paths.length} file(s) scanned${via})${rebase ? ` — rebase still in progress, safe to \`git rebase --continue\`` : ""}.`);
        return;
      }
      console.error(`⛔ Not clean — do NOT continue the rebase or push.`);
      if (via)
        console.error(`  scanned ${paths.length} file(s)${via}`);
      if (indeterminate) {
        console.error(`  [?] indeterminate: no base ref could be resolved and 0 file(s) were scanned — the gate proved nothing.`);
        console.error(`      Name one explicitly: ${recheckCommand("origin/<base>")}`);
      }
      const root = unmerged.length ? printedRoot() : null;
      for (const c of enumerationFailed)
        console.error(`  [E] could not enumerate paths: ${c} — the gate cannot certify a tree it could not read`);
      for (const f of unmerged)
        console.error(`  [U] ${f} — still unmerged; resolve it, then: ${anchoredGit(root, `add -- ${shellQuote(f)}`)}`);
      for (const h of markers.slice(0, 20))
        console.error(`  [M] ${h.path}:${h.line}: ${h.text.slice(0, 60)}`);
      if (markers.length > 20)
        console.error(`  … ${markers.length - 20} more marker line(s)`);
    });
    if (!clean)
      process.exit(8);
  }));
  pr.command("packet <number>").description("Emit the pre-baked review packet for a PR: spec/brief, description, CI, unresolved threads, evidence, and a noise-filtered budgeted diff — everything the loop reviewer needs in one call").option("--repo <fullname>", "Override target repo").option("--json", "Emit the packet as a structured object instead of markdown").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const degraded = [...ctx.degraded];
    const prView = ghPRView(repo, number);
    let threads = [];
    let threadsUnavailable = false;
    try {
      threads = ghReviewThreads(repo, number);
    } catch (e) {
      threadsUnavailable = true;
      degraded.push(GITHUB_GRAPHQL_DEP);
      console.warn(reviewThreadsUnavailableWarning(flattenCause(e)));
    }
    const diff = ghPRDiffText(repo, number);
    let issue = null;
    const bodyRef = linkedIssueRef(prView.body);
    const closingRef = prView.closingIssuesReferences?.[0];
    const linkedNum = bodyRef?.number ?? closingRef?.number ?? 0;
    const closing = bodyRef ? bodyRef.closing : closingRef !== undefined;
    let specUnavailable = null;
    let specNotReadable = null;
    if (linkedNum > 0) {
      try {
        issue = { ...ghIssueView(repo, linkedNum), linkKind: closing ? "closes" : "part-of" };
      } catch (e) {
        if (classifyIssueReadFailure(e) === "not-an-issue") {
          specNotReadable = { number: linkedNum, repo };
          console.warn(specNotReadableIssueNote(linkedNum, repo));
        } else {
          specUnavailable = linkedNum;
          if (!degraded.includes(GITHUB_GRAPHQL_DEP))
            degraded.push(GITHUB_GRAPHQL_DEP);
          console.warn(specUnavailableWarning(linkedNum, flattenCause(e)));
        }
      }
    }
    let features;
    let skipCause = null;
    let featureMapNotApplicable = null;
    if (!ctx.project.projectId) {
      if (ctx.projectNotApplicable)
        featureMapNotApplicable = ctx.project.repoFullName;
      else
        skipCause = "no ShipFlow project resolved for the target repo";
    }
    if (ctx.project.projectId) {
      try {
        const fm = await ctx.client.getFeatureMapping(ctx.creds.org, ctx.project.projectId);
        features = Object.entries(fm.features ?? {}).map(([key, f]) => ({
          key,
          name: f.name || key,
          paths: f.paths ?? [],
          layer: f.layer || undefined,
          description: f.description || undefined,
          testPriority: f.test_priority || undefined
        }));
      } catch (e) {
        if (isDependencyUnavailable(e))
          degraded.push(SHIPFLOW_API_DEP);
        skipCause = flattenCause(e);
      }
    }
    if (skipCause && !ctx.degraded.length)
      console.warn(featureMapSkippedWarning(skipCause));
    else if (featureMapNotApplicable)
      console.warn(featureMapNotApplicableNote(featureMapNotApplicable));
    emit(opts, {
      ...withProvenance(buildReviewPacketData({ pr: prView, threads, diff, issue, features, repo, threadsUnavailable, specUnavailable, specNotReadable, featureMapSkipCause: skipCause, featureMapNotApplicable })),
      ...degradedField({ degraded })
    }, () => console.log(buildReviewPacket({ pr: prView, threads, diff, issue, features, repo, threadsUnavailable, specUnavailable, specNotReadable, featureMapSkipCause: skipCause, featureMapNotApplicable })), { pretty: true });
  }));
  pr.command("diff <number>").description("Capture a PR's FULL unfiltered diff from GitHub to a file — the security scan's input. Never reads local git, so a detached or stale worktree cannot empty it; exits 9 when the diff has zero files, unconditionally, and writes nothing at all in that case").requiredOption("--out <path>", "File to write the raw diff bytes to").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const diff = ghPRDiffText(repo, number);
    const census = changedFilesOrNull(repo, number);
    const names = census.paths;
    const files = countDiffFiles(diff);
    const lines = countDiffLines(diff);
    const sha256 = diffDigest(diff);
    const out = {
      number,
      out: opts.out,
      files,
      lines,
      sha256,
      changedFiles: census.unavailable ? null : names.length,
      ...degradedField({ degraded: census.unavailable ? [...ctx.degraded, GITHUB_REST_DEP] : ctx.degraded })
    };
    if (files === 0) {
      emit(opts, { ...out, ok: false, reason: "empty diff capture" }, () => {
        console.error(`⛔ Empty diff capture for PR #${number}: GitHub served 0 file(s), so nothing was written to ${opts.out}; ${census.unavailable ? "GitHub's file list could not be read" : `GitHub's file list reports ${names.length} changed file(s)`}.`);
        console.error(`   Nothing here is scannable — do NOT scan ${opts.out} and do NOT report CLEAN.`);
        if (names.length)
          console.error(`   Changed per GitHub: ${names.slice(0, 10).join(", ")}${names.length > 10 ? ` … (+${names.length - 10})` : ""}`);
        else if (!census.unavailable)
          console.error(`   Both sources came back empty — treat that as "could not read this PR", not as "this PR is empty".`);
      });
      process.exit(SCAN_EXIT);
    }
    writeCapture(opts.out, diff);
    emit(opts, { ...out, ok: true }, () => console.log(`files=${files} lines=${lines} sha256=${sha256}`));
  }));
  pr.command("post-review <number>").description("Post the loop reviewer's findings as a formal review with INLINE diff-anchored comments (like the server) — findings sit on the code diff, not a diff-less top-level comment").option("--summary <text>", `${SUMMARY_RULE}. Each concern is a --findings entry; anything else is REFUSED (exit 1, nothing posted) (issue #1437)`).option("--verdict <v>", `One of: ${LOOP_VERDICTS.join(" | ")}. Anything else is REFUSED (exit 1, nothing posted) — never rewritten to \`comment\` (issue #671)`, "comment").option("--findings <path>", "JSON file of findings (array or {findings:[...], coverage:[{item,status,evidence}]}). Pass '-' to read stdin — stdin is read ONLY with '-'. Without the flag the command posts ZERO findings, and a bare `… | pr post-review` FAILS LOUDLY (exit 1, nothing posted) instead of dropping the pipe silently: any byte seen on stdin before the review is posted refuses, however slow the producer (issue #427)").option("--scan-files <n>", "Attestation (issue #407): how many files the security scan actually READ. Cross-checked against GitHub's changed-file count; required to post --verdict approve on a code diff").option("--scan-report <path>", "The security scan's written findings — must be a non-empty file; required to approve, and recorded in the review body").option("--scan-digest <sha256>", "The `sha256=` that `pr diff` printed for the capture you scanned — re-derived from GitHub and refused when it differs; required to approve").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const rawVerdict = (opts.verdict ?? "").trim();
    if (!LOOP_VERDICTS.includes(rawVerdict)) {
      console.error(`Unknown review verdict "${opts.verdict ?? ""}" — valid: ${LOOP_VERDICTS.join(", ")}`);
      console.error(`   Nothing was posted. A blocking verdict is \`--verdict request_changes\`. An infra-gate failure is \`--verdict blocked\`.`);
      process.exit(1);
    }
    const verdict = rawVerdict;
    const summaryText = stripScanLines(opts.summary ?? "");
    const summaryErr = summaryShapeError(summaryText);
    if (summaryErr) {
      console.error(`--summary does not fit the review layout: ${summaryErr}.`);
      console.error(`   Nothing was posted. The summary is ${SUMMARY_RULE}.`);
      console.error(`   Post each concern as a --findings entry. A merge-gate blocker with no file is ${GATE_FINDING_SHAPE}.`);
      process.exit(1);
    }
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    let rawFindings;
    let stdinWatch = null;
    if (opts.findings && opts.findings !== "-")
      rawFindings = readFileSync5(opts.findings, "utf8");
    else if (opts.findings === "-")
      rawFindings = await readStdin();
    else {
      stdinWatch = watchStdinBytes();
      if (await stdinWatch.within(STDIN_PEEK_MS))
        refuseUnflaggedPipe(number);
      rawFindings = "";
    }
    let parsed;
    try {
      parsed = JSON.parse(rawFindings || "[]");
    } catch {
      console.error("--findings must be valid JSON (an array, or {findings:[...], coverage:[{item,status,evidence}]})");
      process.exit(1);
    }
    const parsedInput = parsePostReviewInput(parsed);
    if (!parsedInput.ok) {
      console.error(parsedInput.error);
      console.error("   Nothing was posted.");
      process.exit(1);
    }
    const issueErr = findingsIssueGuardError(parsedInput.findings);
    if (issueErr) {
      console.error(`--findings: ${issueErr}`);
      console.error("   Nothing was posted. Each finding needs a non-empty string `issue` (not title/summary).");
      process.exit(1);
    }
    const findings = collapseReviewFindings(parsedInput.findings);
    const coverage = collapseCoverageRows(parsedInput.coverage);
    if (!verdictAllowsFindings(verdict) && findings.length > 0) {
      console.error(`--verdict ${verdict} refuses --findings (${findings.length} ${findings.length === 1 ? "entry" : "entries"}) — a blocked gate is not a code verdict.`);
      console.error("   Nothing was posted. Omit --findings (or pass an empty array).");
      process.exit(1);
    }
    const census = changedFilesOrNull(repo, number);
    const approving = verdict === "approve";
    let prDiff = null;
    if (approving) {
      try {
        prDiff = ghPRDiffText(repo, number);
      } catch {
        prDiff = null;
      }
    }
    const scan = evaluateScanAttestation({
      approving,
      attested: parseScanFiles(opts.scanFiles),
      expected: census.unavailable ? null : census.paths.length,
      paths: census.paths,
      reportExists: scanReportUsable(opts.scanReport),
      attestedDigest: opts.scanDigest ?? null,
      actualDigest: prDiff === null ? null : diffDigest(prDiff)
    });
    const scanField = { files: scan.files, expected: scan.expected, verdict: scan.verdict };
    if (!scan.ok) {
      emit(opts, { number, verdict, posted: false, scan: scanField, ...degradedField({ degraded: [...ctx.degraded, ...scan.degraded] }) }, () => {
        console.error(`⛔ Not posting an approve review on PR #${number}: ${scan.reason}`);
        console.error(`   Capture the diff server-side, READ that file, then attest to what you read:`);
        console.error(`     renaiss-shipflow pr diff ${number} --out /tmp/pr-${number}.patch   # prints files=<n> … sha256=<hex>`);
        console.error(`     …then re-run with --scan-files <n> --scan-report <path> --scan-digest <sha256>.`);
        console.error(`   Reporting that the scan could not run is always allowed: --verdict blocked (infra) or --verdict request_changes.`);
      });
      process.exit(SCAN_EXIT);
    }
    const diffText = prDiff ?? ghPRDiffText(repo, number);
    const anchors = diffAnchors(diffText);
    const hunks = diffHunks(diffText);
    const summary = [
      summaryText,
      recordsScanLine(scan, approving) ? scanAttestationLine(scan, opts.scanReport, opts.scanDigest) : ""
    ].filter(Boolean).join(`

`);
    const payload = buildReviewPayload({
      summary,
      verdict,
      findings,
      anchors,
      hunks,
      coverage: verdictAllowsFindings(verdict) ? coverage : [],
      walkthrough: buildWalkthroughTable(diffFileStats(diffText), isNoiseDiffPath)
    });
    if (stdinWatch && await stdinWatch.sawBytes())
      refuseUnflaggedPipe(number);
    stdinWatch?.release();
    try {
      const headSha = ghPRHeadOid(repo, number) ?? "";
      const patch = diffDigest(diffText);
      if (headSha && patch) {
        payload.body = stampLoopReview(payload.body, { head: headSha, patch });
      }
    } catch {}
    ghCreateReview(repo, number, payload);
    const inlineCount = payload.comments.length;
    const foldedCount = findings.length - inlineCount;
    emit(opts, { number, verdict, posted: true, inline: inlineCount, folded: foldedCount, scan: scanField, ...degradedField({ degraded: [...ctx.degraded, ...scan.degraded] }) }, () => console.log(`Posted ${verdict} review on #${number}: ${inlineCount} inline finding(s) on the diff${foldedCount ? `, ${foldedCount} folded into the body` : ""}.`));
  }));
  pr.command("approve <number>").description("Record the loop reviewer's approval: adds the shipflow-approved label (the automerge approval source; a medium/high risk tier also needs a human review) + an optional comment").option("--comment <text>", "Reviewer summary to post on the PR").option("--scan-files <n>", "Attestation (issue #407): how many files the security scan actually READ. Cross-checked against GitHub's changed-file count; required to approve a code diff").option("--scan-report <path>", "The security scan's written findings — must be a non-empty file; required to approve, and recorded in the approval comment").option("--scan-digest <sha256>", "The `sha256=` that `pr diff` printed for the capture you scanned — re-derived from GitHub and refused when it differs; required to approve").option("--repo <fullname>", "Override target repo").option("--force", "Approve even with unresolved review threads (not recommended)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const threadCensus = reviewThreadCensus(ghReviewThreads(repo, number), ghCurrentLogin());
    if (threadCensus.unresolvedThreads && !opts.force) {
      const rows = threadCensus.unresolved.map((t) => [t.author ?? "?", `${t.path}:${t.line ?? "?"}`, t.body.split(`
`)[0].slice(0, 80)]);
      const list = renderTable(["Reviewer", "Location", "Comment"], rows).map((l) => `  ${l}`).join(`
`);
      emit(opts, { number, approved: false, unresolvedThreads: threadCensus.unresolvedThreads, ...degradedField(ctx) }, () => console.error(`⛔ Not approving PR #${number}: ${threadCensus.unresolvedThreads} unresolved review thread(s):
${list}
Address + resolve them (pr resolve), then approve (or --force).`));
      process.exit(7);
    }
    const census = changedFilesOrNull(repo, number);
    const scan = evaluateScanAttestation({
      approving: true,
      attested: parseScanFiles(opts.scanFiles),
      expected: census.unavailable ? null : census.paths.length,
      paths: census.paths,
      reportExists: scanReportUsable(opts.scanReport),
      attestedDigest: opts.scanDigest ?? null,
      actualDigest: prDiffDigestOrNull(repo, number)
    });
    const scanField = { files: scan.files, expected: scan.expected, verdict: scan.verdict };
    if (!scan.ok) {
      emit(opts, { number, approved: false, scan: scanField, ...degradedField({ degraded: [...ctx.degraded, ...scan.degraded] }) }, () => {
        console.error(`⛔ Not approving PR #${number}: ${scan.reason}`);
        console.error(`   Capture the diff server-side, READ that file, then attest to what you read:`);
        console.error(`     renaiss-shipflow pr diff ${number} --out /tmp/pr-${number}.patch   # prints files=<n> … sha256=<hex>`);
        console.error(`     …then re-run: renaiss-shipflow pr approve ${number} --scan-files <n> --scan-report <path> --scan-digest <sha256>`);
        console.error(`   A scan that could not run is --verdict blocked (pr post-review ${number} --verdict blocked), never an approval.`);
      });
      process.exit(SCAN_EXIT);
    }
    const headSha = commitSha(ghPRHeadOid(repo, number));
    if (!headSha) {
      emit(opts, { number, approved: false, scan: scanField, ...degradedField({ degraded: [...ctx.degraded, GITHUB_REST_DEP] }) }, () => {
        console.error(`⛔ Not approving PR #${number}: the current head SHA could not be read, so the approval cannot be bound to a commit.`);
        console.error(`   No label was applied — a label with no SHA is the exact hole this gate exists to close. Re-run when GitHub answers.`);
      });
      process.exit(SCAN_EXIT);
    }
    opts.comment = [stripScanLines(opts.comment ?? ""), scanAttestationLine(scan, opts.scanReport, opts.scanDigest), renderApprovedHeadMarker(headSha)].filter(Boolean).join(`

`);
    try {
      execSync6(`gh pr comment ${number} --repo ${shellQuote(repo)} --body ${shellQuote(stampLoopReview(opts.comment, headSha && opts.scanDigest ? { head: headSha, patch: opts.scanDigest } : undefined))}`, { stdio: ["ignore", "ignore", "inherit"] });
    } catch (e) {
      emit(opts, { number, approved: false, scan: scanField, ...degradedField({ degraded: [...ctx.degraded, GITHUB_REST_DEP] }) }, () => {
        console.error(`⛔ Not approving PR #${number}: the scan attestation comment could not be posted (${flattenCause(e)}).`);
        console.error(`   No label was applied — an approval whose attestation is missing from the PR is exactly the unfalsifiable state this gate exists to prevent. Re-run when GitHub answers.`);
      });
      process.exit(SCAN_EXIT);
    }
    ghEnsureLabel(repo, APPROVED_LABEL, labelColorFor(APPROVED_LABEL), "Reviewed and approved by the ShipFlow loop reviewer");
    ghIssueAddLabels(repo, number, [APPROVED_LABEL]);
    ghIssueRemoveLabel(repo, number, NEEDS_HUMAN_LABEL);
    emit(opts, { number, approved: true, label: APPROVED_LABEL, approvedSha: headSha, scan: scanField, ...degradedField(ctx) }, () => console.log(`✅ PR #${number} approved — labelled "${APPROVED_LABEL}" (automerge can proceed under an auto-* policy).
   ${scanAttestationLine(scan, opts.scanReport, opts.scanDigest)}
   bound to ${headSha}`));
  }));
  pr.command("reviews <number>").description("Read-only query of unresolved review threads (incl. bots) — parse JSON blocking/unresolvedThreads; rc is not the signal (always 0, like pr ready)").option("--repo <fullname>", "Override target repo").option("--thread <id...>", "Show selected unresolved threads; global blocker counts stay unchanged").option("--full", "Include complete finding bodies (first comment of each thread)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const threads = ghReviewThreads(repo, number, { fullBodies: opts.full });
    const census = reviewThreadCensus(threads, ghCurrentLogin());
    const selectedIds = new Set(opts.thread ?? []);
    const unknown = [...selectedIds].filter((id) => !census.unresolved.some((t) => t.id === id));
    if (unknown.length)
      throw new Error(`Unresolved review thread(s) not found: ${unknown.join(", ")}. Refresh pr reviews before acting.`);
    const selected = selectedIds.size ? census.unresolved.filter((t) => selectedIds.has(t.id)) : census.unresolved;
    const revView = ghPRReviewsView(repo, number);
    const shipflowReview = parseShipFlowReviewForHead(revView, revView.headRefOid, resolveIntentGateAuditAuthorSlug().slug);
    const out = {
      number,
      blocking: census.blocking || Boolean(shipflowReview?.requestsChanges),
      unresolvedThreads: census.unresolvedThreads,
      externalUnresolved: census.externalUnresolved,
      reviewers: [...new Set(threads.map((t) => t.author).filter(Boolean))],
      threads: selected.map((t) => ({ id: t.id, author: t.author, path: t.path, line: t.line, body: t.body, bodyTruncated: t.bodyTruncated ?? false })),
      ...shipflowReview ? { shipflowReview } : {},
      ...degradedField(ctx)
    };
    emit(opts, withProvenance(out), () => {
      if (!census.unresolvedThreads && !shipflowReview?.requestsChanges) {
        console.log(`✅ PR #${number}: no unresolved review threads.`);
        return;
      }
      if (census.unresolvedThreads) {
        console.log(`PR #${number}: ${census.unresolvedThreads} unresolved thread(s)${out.blocking ? " — BLOCKS approval/merge" : ""}`);
        if (opts.full) {
          for (const t of selected)
            console.log(`
${t.id} · ${t.author || "?"} · ${t.path}:${t.line ?? "?"}
${t.body}`);
        } else {
          const rows = selected.map((t) => [t.id, t.author || "?", `${t.path}:${t.line ?? "?"}`, t.body.split(`
`)[0].slice(0, 90)]);
          for (const l of renderTable(["Thread", "Reviewer", "Location", "Comment preview"], rows))
            console.log(`  ${l}`);
          console.log(`Read a complete finding: pr reviews ${number} --thread <id> --full`);
        }
      }
      if (shipflowReview?.requestsChanges) {
        console.log(`
ShipFlow review (${shipflowReview.headSha.slice(0, 8)}): NEEDS CHANGES — ${shipflowReview.bodyOnlyFindings.length} body-only finding(s)${out.blocking ? " — BLOCKS approval/merge" : ""}`);
        if (shipflowReview.summary)
          console.log(`  ${shipflowReview.summary}`);
        for (const f of shipflowReview.bodyOnlyFindings) {
          console.log(`  • ${f.path ? `${f.path}: ` : ""}${f.issue}`);
          if (opts.full && f.detail)
            console.log(`    ${f.detail}`);
        }
      }
    }, { pretty: true });
  }));
  pr.command("await-checks <number>").description("Block until the PR's checks resolve (bounded) — JSON {ci: pass|fail|pending}; exit 0 on resolution (caller judges), exit 11 still-pending at timeout (issue #608)").option("--repo <fullname>", "Override target repo").option("--timeout-minutes <n>", "Bounded wait ceiling", "15").option("--interval-seconds <n>", "Poll interval", "30").option("--json", "Output JSON").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    if (Number.isNaN(number)) {
      const msg = `pr await-checks: "${numberStr}" is not a PR number`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    const timeoutMs = parseIntOr(opts.timeoutMinutes, 15) * 60000;
    const intervalMs = Math.max(5, parseIntOr(opts.intervalSeconds, 30)) * 1000;
    const started = Date.now();
    let ci = "pending";
    for (;; ) {
      ci = classifyChecks(ghPRCheckLines(repo, number));
      if (ci !== "pending" || Date.now() - started + intervalMs > timeoutMs)
        break;
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    const elapsedSeconds = Math.round((Date.now() - started) / 1000);
    emit(opts, { number, ci, elapsedSeconds, ...degradedField(ctx) }, () => console.log(`${ci === "pass" ? "✅" : ci === "fail" ? "❌" : "⏳"} PR #${number} checks: ${ci} after ${elapsedSeconds}s`), { pretty: true });
    if (ci === "pending")
      process.exit(11);
  }));
  pr.command("await-review <number>").description("Block until ShipFlow reviews the PR's current head (bounded by timeout and --max-polls) — returns verdict, inline threads, and body-only findings; exit 0 reviewed/closed, exit 11 still pending").option("--repo <fullname>", "Override target repo").option("--head <sha>", "Target head SHA to wait for (defaults to the PR's current headRefOid)").option("--timeout-minutes <n>", "Bounded wait ceiling in minutes (default 10, max 30)", "10").option("--interval-seconds <n>", "Poll interval in seconds (default 30)", "30").option("--max-polls <n>", "Maximum poll attempts for a single session wait (default 20, max 60)", "20").option("--full", "Include complete inline thread bodies and Further findings details").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    if (Number.isNaN(number)) {
      const msg = `pr await-review: "${numberStr}" is not a PR number`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    const MAX_TIMEOUT_MINUTES = 30;
    const MAX_POLLS_CEILING = 60;
    const rawTimeout = parseIntOr(opts.timeoutMinutes, 10);
    const timeoutMinutes = Math.min(MAX_TIMEOUT_MINUTES, rawTimeout);
    const timeoutMs = timeoutMinutes * 60000;
    const intervalMs = Math.max(1, parseIntOr(opts.intervalSeconds, 30)) * 1000;
    const rawMaxPolls = /^\d+$/.test((opts.maxPolls ?? "").trim()) ? parseInt(opts.maxPolls.trim(), 10) : NaN;
    if (!Number.isSafeInteger(rawMaxPolls) || rawMaxPolls <= 0) {
      const msg = `pr await-review: invalid --max-polls "${opts.maxPolls}" (expected positive integer, max ${MAX_POLLS_CEILING})`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    const maxPolls = Math.min(MAX_POLLS_CEILING, rawMaxPolls);
    const trustedSlug = resolveIntentGateAuditAuthorSlug().slug;
    const started = Date.now();
    let targetHead = opts.head ? commitSha(opts.head) : null;
    if (opts.head && !targetHead) {
      const msg = `pr await-review: invalid --head "${opts.head}" (expected 40-char commit SHA)`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    let review = null;
    let prState = "OPEN";
    let polls = 0;
    for (;; ) {
      polls++;
      const revView = ghPRReviewsView(repo, number);
      prState = (revView.state ?? "OPEN").toUpperCase();
      if (!targetHead)
        targetHead = commitSha(revView.headRefOid);
      if (!targetHead) {
        const msg = `pr await-review: could not resolve head SHA for PR #${number}`;
        if (opts.json)
          console.log(JSON.stringify({ error: msg }));
        else
          console.error(`⛔ ${msg}`);
        process.exit(1);
      }
      if (prState === "MERGED" || prState === "CLOSED")
        break;
      review = parseShipFlowReviewForHead(revView, targetHead, trustedSlug);
      if (review || polls >= maxPolls || Date.now() - started + intervalMs > timeoutMs)
        break;
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    const isClosed = prState === "MERGED" || prState === "CLOSED";
    let threads = [];
    let census = reviewThreadCensus([], "");
    if (!isClosed) {
      threads = ghReviewThreads(repo, number, { fullBodies: opts.full });
      census = reviewThreadCensus(threads, ghCurrentLogin());
    }
    const elapsedSeconds = Math.round((Date.now() - started) / 1000);
    const status = isClosed ? "closed" : review ? "reviewed" : "pending";
    const verdict = isClosed ? prState.toLowerCase() : review ? review.verdict : "pending";
    const needsFix = !isClosed && Boolean(review?.requestsChanges || census.unresolvedThreads > 0);
    const payload = withProvenance({
      number,
      headSha: targetHead,
      status,
      verdict,
      needsFix,
      summary: review?.summary ?? "",
      unresolvedThreads: census.unresolvedThreads,
      threads: census.unresolved.map((t) => ({ id: t.id, author: t.author, path: t.path, line: t.line, body: t.body, bodyTruncated: t.bodyTruncated ?? false })),
      bodyOnlyFindings: review?.bodyOnlyFindings ?? [],
      polls,
      maxPolls,
      elapsedSeconds,
      ...degradedField(ctx)
    });
    emit(opts, payload, () => {
      if (isClosed) {
        console.log(`ℹ️  PR #${number} is ${prState} — skipping review wait.`);
        return;
      }
      if (status === "pending") {
        console.log(`⏳ PR #${number} (${targetHead.slice(0, 8)}): ShipFlow review still pending after ${polls}/${maxPolls} poll(s), ${elapsedSeconds}s`);
        return;
      }
      const icon = needsFix ? "✏️" : "✅";
      console.log(`${icon} PR #${number} (${targetHead.slice(0, 8)}): ${verdict} · ${census.unresolvedThreads} thread(s) · ${payload.bodyOnlyFindings.length} body-only finding(s) (${polls} poll(s), ${elapsedSeconds}s)`);
      if (payload.summary)
        console.log(`  ${payload.summary}`);
      for (const t of payload.threads) {
        console.log(`  • [thread ${t.id}] ${t.path}:${t.line ?? "?"} — ${t.body.split(`
`)[0].slice(0, 100)}`);
      }
      for (const f of payload.bodyOnlyFindings) {
        console.log(`  • [body] ${f.path ? `${f.path}: ` : ""}${f.issue}`);
        if (opts.full && f.detail)
          console.log(`    ${f.detail}`);
      }
    }, { pretty: true });
    if (status === "pending")
      process.exit(11);
  }));
  pr.command("monitor <number>").description("Monitor a single PR's CI checks, merge conflicts, native/advisory reviews, and inline threads (bounded) — wakes immediately on failures/findings or close; exit 0 resolved, exit 11 still pending").option("--repo <fullname>", "Override target repo").option("--head <sha>", "Target head SHA to monitor (defaults to the PR's current headRefOid)").option("--once", "Run one snapshot poll and exit immediately without sleeping (for scheduled single-PR checks)").option("--timeout-minutes <n>", "Bounded wait ceiling in minutes (default 10, max 30)", "10").option("--interval-seconds <n>", "Poll interval in seconds (default 30, max 300)", "30").option("--max-polls <n>", "Maximum poll attempts (default 20, max 60)", "20").option("--ci-grace-seconds <n>", "Seconds to wait for CI checks to appear when none are reported yet (default 60, max 300)", "60").option("--no-wait-review", "Do not wait for ShipFlow's review on the current head before reporting clean").option("--full", "Include complete inline thread bodies and Further findings details").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const failUsage = (msg) => {
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    };
    if (Number.isNaN(number) || number <= 0) {
      failUsage(`pr monitor: "${numberStr}" is not a PR number`);
    }
    const parseStrictInt = (raw, flag, min, max) => {
      const trimmed = (raw ?? "").trim();
      if (!/^\d+$/.test(trimmed)) {
        failUsage(`pr monitor: invalid ${flag} "${raw}" (expected integer ${min}..${max})`);
      }
      const n = parseInt(trimmed, 10);
      if (!Number.isSafeInteger(n) || n < min) {
        failUsage(`pr monitor: invalid ${flag} "${raw}" (expected integer >= ${min}, max ${max})`);
      }
      return Math.min(max, n);
    };
    const timeoutMinutes = parseStrictInt(opts.timeoutMinutes, "--timeout-minutes", 0, 30);
    const intervalSeconds = parseStrictInt(opts.intervalSeconds, "--interval-seconds", 1, 300);
    const maxPolls = parseStrictInt(opts.maxPolls, "--max-polls", 1, 60);
    const ciGraceSeconds = parseStrictInt(opts.ciGraceSeconds, "--ci-grace-seconds", 0, 300);
    const effectiveMaxPolls = opts.once ? 1 : maxPolls;
    const timeoutMs = timeoutMinutes * 60000;
    const intervalMs = intervalSeconds * 1000;
    const noCiGraceMs = ciGraceSeconds * 1000;
    const trustedSlug = resolveIntentGateAuditAuthorSlug().slug;
    const requireCi = resolveRequireCi();
    const waitForShipFlowReview = opts.waitReview !== false;
    let targetHead = opts.head ? commitSha(opts.head) : null;
    if (opts.head && !targetHead) {
      failUsage(`pr monitor: invalid --head "${opts.head}" (expected 40-char commit SHA)`);
    }
    const started = Date.now();
    let me = null;
    let polls = 0;
    let view = {};
    let census = reviewThreadCensus([], "");
    let evaluation = null;
    for (;; ) {
      polls++;
      view = ghPRMonitorView(repo, number);
      const prState = (view.state ?? "OPEN").trim().toUpperCase();
      const isClosed = prState === "MERGED" || prState === "CLOSED";
      const currentHead = commitSha(view.headRefOid);
      if (isClosed) {
        evaluation = evaluatePrMonitorSnapshot({
          pr: view,
          targetHead: targetHead ?? currentHead ?? "",
          unresolvedThreads: 0,
          trustedAppSlug: trustedSlug,
          requireCi,
          waitForShipFlowReview,
          once: Boolean(opts.once),
          elapsedMs: Date.now() - started,
          noCiGraceMs
        });
        break;
      }
      if (!targetHead) {
        targetHead = currentHead;
      }
      if (!targetHead) {
        return failUsage(`pr monitor: could not resolve head SHA for PR #${number}`);
      }
      const resolvedHead = targetHead;
      if (currentHead && currentHead !== resolvedHead) {
        evaluation = evaluatePrMonitorSnapshot({
          pr: view,
          targetHead: resolvedHead,
          unresolvedThreads: 0,
          trustedAppSlug: trustedSlug,
          requireCi,
          waitForShipFlowReview,
          once: Boolean(opts.once),
          elapsedMs: Date.now() - started,
          noCiGraceMs
        });
        break;
      }
      if (me === null)
        me = ghCurrentLogin();
      const threads = ghReviewThreads(repo, number, { fullBodies: opts.full });
      census = reviewThreadCensus(threads, me);
      evaluation = evaluatePrMonitorSnapshot({
        pr: view,
        targetHead: resolvedHead,
        unresolvedThreads: census.unresolvedThreads,
        trustedAppSlug: trustedSlug,
        requireCi,
        waitForShipFlowReview,
        once: Boolean(opts.once),
        elapsedMs: Date.now() - started,
        noCiGraceMs
      });
      if (evaluation.done || opts.once || polls >= effectiveMaxPolls || Date.now() - started + intervalMs > timeoutMs) {
        break;
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }
    const ev = evaluation;
    const elapsedSeconds = Math.round((Date.now() - started) / 1000);
    const bodyOnlyFindings = ev.shipflowReview?.bodyOnlyFindings ?? [];
    const payload = withProvenance({
      number,
      url: view.url ?? "",
      headSha: targetHead ?? ev.currentHeadSha ?? null,
      ...ev.currentHeadSha && targetHead && ev.currentHeadSha !== targetHead ? { currentHeadSha: ev.currentHeadSha } : {},
      isDraft: Boolean(view.isDraft),
      status: ev.status,
      verdict: ev.verdict,
      needsFix: ev.needsFix,
      action: ev.action,
      reasons: ev.reasons,
      pendingReasons: ev.pendingReasons,
      ciState: ev.ciState,
      failingChecks: ev.failingChecks,
      conflicting: ev.conflicting,
      mergeable: ev.mergeable,
      reviewDecision: ev.reviewDecision,
      summary: ev.shipflowReview?.summary ?? "",
      ...ev.shipflowReview ? { shipflowReview: ev.shipflowReview } : {},
      unresolvedThreads: census.unresolvedThreads,
      externalUnresolved: census.externalUnresolved,
      threads: census.unresolved.map((t) => ({
        id: t.id,
        author: t.author,
        path: t.path,
        line: t.line,
        body: t.body,
        bodyTruncated: t.bodyTruncated ?? false
      })),
      bodyOnlyFindings,
      ...ev.warning ? { warning: ev.warning } : {},
      polls,
      maxPolls: effectiveMaxPolls,
      elapsedSeconds,
      ...degradedField(ctx)
    });
    emit(opts, payload, () => {
      const shortSha2 = (payload.headSha ?? "unknown").slice(0, 8);
      if (ev.status === "closed") {
        console.log(`ℹ️  PR #${number} is ${ev.verdict.toUpperCase()} — stopping monitor.`);
        return;
      }
      if (ev.status === "head_moved") {
        console.log(`↻ PR #${number}: head moved from ${shortSha2} to ${(ev.currentHeadSha ?? "unknown").slice(0, 8)} — re-monitor the new head.`);
        return;
      }
      if (ev.status === "pending") {
        console.log(`⏳ PR #${number} (${shortSha2}): pending (${ev.pendingReasons.join(", ")}) · ci=${ev.ciState} after ${polls}/${effectiveMaxPolls} poll(s), ${elapsedSeconds}s`);
        if (ev.warning)
          console.log(`  ⚠️  ${ev.warning}`);
        return;
      }
      if (ev.status === "clean") {
        console.log(`✅ PR #${number} (${shortSha2}): clean (${ev.verdict}) · ci=${ev.ciState} · 0 threads (${polls} poll(s), ${elapsedSeconds}s) — ready for human merge`);
        if (ev.warning)
          console.log(`  ⚠️  ${ev.warning}`);
        return;
      }
      console.log(`✏️  PR #${number} (${shortSha2}): needs_fix (${ev.action}: ${ev.reasons.join(", ")}) · ci=${ev.ciState} · ${census.unresolvedThreads} thread(s) · ${bodyOnlyFindings.length} body-only finding(s) (${polls} poll(s), ${elapsedSeconds}s)`);
      if (ev.conflicting) {
        console.log(`  • [conflict] branch conflicts with ${view.baseRefName || "base"} — run: renaiss-shipflow pr sync ${number} --keep-conflicts`);
      }
      for (const c of ev.failingChecks) {
        console.log(`  • [ci] ${c.workflow ? `${c.workflow} / ` : ""}${c.name} (${c.conclusion || c.status})${c.url ? ` — ${c.url}` : ""}`);
      }
      if (payload.summary)
        console.log(`  ${payload.summary}`);
      for (const t of payload.threads) {
        console.log(`  • [thread ${t.id}] ${t.path}:${t.line ?? "?"} — ${t.body.split(`
`)[0].slice(0, 100)}`);
      }
      for (const f of bodyOnlyFindings) {
        console.log(`  • [body] ${f.path ? `${f.path}: ` : ""}${f.issue}`);
        if (opts.full && f.detail)
          console.log(`    ${f.detail}`);
      }
    }, { pretty: true });
    if (ev.status === "pending")
      process.exit(11);
  }));
  pr.command("note <number>").description("Post a general PR comment WITH the loop marker — the loop's ONLY sanctioned free-text comment path (issue #603): an unmarked comment re-reads as a reporter correction on gated PRs (#477)").option("--repo <fullname>", "Override target repo").option("--body <text>", "Comment body (required)").option("--rework-from <commentId>", "Echo the acted-on comment id so the correction horizon moves (rework replies)").option("--json", "Output JSON").action(runAction(async (numberStr, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    if (Number.isNaN(number)) {
      const msg = `pr note: "${numberStr}" is not a PR number`;
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    const body = (opts.body ?? "").trim();
    if (!body) {
      const msg = "pr note requires --body — an empty loop note has nothing to mark";
      if (opts.json)
        console.log(JSON.stringify({ error: msg }));
      else
        console.error(`⛔ ${msg}`);
      process.exit(1);
    }
    ghIssueComment(repo, number, renderPrNoteBody(body, opts.reworkFrom));
    emit(opts, { number, noted: true, marked: true, ...degradedField(ctx) }, () => console.log(`\uD83D\uDCDD marked note posted on PR #${number}`), { pretty: true });
  }));
  pr.command("review-claim <number>").description("Tell ShipFlow this loop reviews the PR itself: the server's pr_review workflow skips the PR until the claim lapses (default 2h) or is released").option("--release", "Drop the claim so the server reviews the PR's next push").option("--ttl-minutes <n>", "Claim lifetime in minutes (server default 120, capped at 1440)").option("--head <sha>", "Head SHA the loop is reviewing (informational)").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const ttlMinutes = opts.ttlMinutes === undefined ? undefined : Number(opts.ttlMinutes);
    const invalid = Number.isNaN(number) ? `"${numberStr}" is not a PR number` : ttlMinutes !== undefined && !(Number.isInteger(ttlMinutes) && ttlMinutes > 0) ? `--ttl-minutes must be a positive whole number, got "${opts.ttlMinutes}"` : null;
    if (invalid) {
      if (opts.json)
        console.log(JSON.stringify({ error: `pr review-claim: ${invalid}` }));
      else
        console.error(`⛔ pr review-claim: ${invalid}`);
      process.exit(1);
    }
    if (opts.release) {
      await ctx.client.reviewRelease(ctx.creds.org, ctx.project.projectId, number, { repo });
      emit(opts, { number, repo, released: true }, () => console.log(`\uD83D\uDD13 Released the loop review claim on PR #${number}; the server reviews its next push.`));
      return;
    }
    const { claim } = await claimLoopReview(ctx, number, { repo, headSha: opts.head, ttlMinutes });
    emit(opts, { number, repo, claim }, () => console.log(`\uD83D\uDD12 PR #${number} is claimed for loop review until ${claim.expiresAt}; the server skips its webhook reviews until then.`));
  }));
  pr.command("resolve <number>").description("Resolve review threads the loop has addressed — requires --reason (posted as the thread reply; issue #1389)").option("--thread <id...>", "Specific thread node-id(s) to resolve (default: all unresolved)").option("--reason <reason>", "Why this thread is resolved (e.g. fixed in <sha>, or why the finding is wrong/intentional); posted as the thread reply").option("--reason-file <path>", "UTF-8 reason file; '-' reads stdin; mutually exclusive with --reason").option("--repo <fullname>", "Override target repo").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    if (opts.reason !== undefined && opts.reasonFile !== undefined) {
      throw new UsageError("pr resolve: --reason and --reason-file are mutually exclusive — pass one or the other.");
    }
    const reasonRaw = opts.reasonFile !== undefined ? readFileSync5(opts.reasonFile === "-" ? 0 : opts.reasonFile, "utf8") : opts.reason;
    const reason = (reasonRaw ?? "").trim();
    if (!reason) {
      throw new UsageError("pr resolve: --reason (or --reason-file) is required — post why the finding is fixed, wrong, or intentional before resolving.");
    }
    const ctx = await loadGhCtx(program2, opts.repo);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const unresolved = ghReviewThreads(repo, number).filter((t) => !t.isResolved);
    const targets = opts.thread?.length ? unresolved.filter((t) => opts.thread.includes(t.id)) : unresolved;
    if (opts.thread?.length) {
      const all = ghReviewThreads(repo, number);
      const trulyUnknown = opts.thread.filter((id) => !all.some((t) => t.id === id));
      if (trulyUnknown.length) {
        throw new UsageError(`pr resolve: unknown thread id(s): ${trulyUnknown.join(", ")}. Refresh with pr reviews.`);
      }
    }
    const replyBody = stampProvenance(reason);
    for (const t of targets) {
      ghReplyToReviewThread(t.id, replyBody);
      ghResolveReviewThread(t.id);
    }
    emit(opts, { number, resolved: targets.length, replied: targets.length, reason, ...degradedField(ctx) }, () => console.log(`\uD83E\uDDF5 Resolved ${targets.length} review thread(s) on PR #${number} (reason posted on each).`));
  }));
  pr.command("match [query]").description("Find open PRs related to a description, current branch, or issue number").option("--repo <fullname>", "Override target repo").option("--issue <n>", "Find open PRs linked to issue #N").option("--branch <name>", "Match against a specific branch name (defaults to current branch)").option("--limit <n>", "Max candidates to return (default 10)").option("--scan-limit <n>", "Open PRs to scan (default 100)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (query, opts) => {
    const ctx = await loadGhCtx(program2, opts.repo);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const limit = opts.limit ? Math.max(1, parseInt(opts.limit, 10)) : 10;
    const scanLimit = opts.scanLimit ? Math.max(1, parseInt(opts.scanLimit, 10)) : 100;
    const explicitBranch = opts.branch?.trim();
    const detectedBranch = explicitBranch ?? (localRepoMatches(repo) ? currentLocalBranch() : "");
    const explicitIssue = opts.issue ? parseInt(opts.issue, 10) : undefined;
    if (opts.issue !== undefined && (!Number.isSafeInteger(explicitIssue) || (explicitIssue ?? 0) <= 0)) {
      throw new UsageError(`pr match: invalid --issue "${opts.issue}"`);
    }
    const branchIssue = !explicitIssue && detectedBranch ? detectIssueFromBranch(detectedBranch) ?? readBranchIssue(detectedBranch) : undefined;
    const issueNumber = explicitIssue ?? branchIssue ?? null;
    const q = (query ?? "").trim();
    const openPrs = ghPRListMatchable(repo, scanLimit);
    const matches = matchOpenPRs(q, openPrs, {
      limit,
      branch: detectedBranch || undefined,
      issueNumbers: issueNumber ? [issueNumber] : []
    });
    const truncated = openPrs.length >= scanLimit;
    emit(opts, {
      repo,
      query: q,
      branch: detectedBranch || null,
      issueNumber,
      scanned: openPrs.length,
      truncated,
      matches,
      ...degradedField(ctx)
    }, () => {
      if (matches.length === 0) {
        console.log(`No related open PRs in ${repo} (scanned ${openPrs.length}).`);
        return;
      }
      const rows = matches.map((m) => [
        `#${m.number}`,
        m.score.toFixed(2),
        m.matchReason,
        m.linkedIssues.length ? m.linkedIssues.map((n) => `#${n}`).join(",") : "—",
        m.branch,
        m.title
      ]);
      for (const l of renderTable(["PR", "Score", "Match", "Issues", "Branch", "Title"], rows))
        console.log(l);
      if (truncated)
        console.warn(`⚠️  scan window full (${openPrs.length}) — older open PRs were not scanned.`);
    }, { pretty: true });
  }));
  pr.command("relate <number>").description("Find (and optionally link with --apply) the matching open issue and related open PRs for an existing PR").option("--repo <fullname>", "Override target repo").option("--issue <n>", "Explicitly link this issue number instead of auto-matching").option("--partial", "Link as 'Part of #N' (no closing keyword) instead of 'Closes #N' when applying").option("--apply", "Update the PR body's ShipFlow footer with the resolved issue link").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (numberStr, opts) => {
    const ctx = await loadCtx(program2);
    const { number, repo } = resolveTarget(ctx, numberStr, opts);
    const prView = ghPRView(repo, number);
    const existingIssues = linkedIssueNumbers(prView);
    const explicitIssue = opts.issue !== undefined ? parseInt(opts.issue, 10) : undefined;
    if (opts.issue !== undefined && (!Number.isSafeInteger(explicitIssue) || (explicitIssue ?? 0) <= 0)) {
      throw new UsageError(`pr relate: invalid --issue "${opts.issue}"`);
    }
    const query = buildPrAutoRelateQuery(prView.title, prView.body);
    let decision = { matched: null, reason: "no-match", candidates: [] };
    if (!explicitIssue && existingIssues.length === 0) {
      const openIssues = ghIssueList(repo, "open", DUPLICATE_SCAN_LIMIT);
      const me = ghCurrentLogin().toLowerCase();
      const claims = await ctx.client.listClaims(ctx.creds.org, ctx.project.projectId);
      const claimedByOther = new Set(claims.filter((c) => c.repo.toLowerCase() === repo.toLowerCase() && (!me || c.actor.toLowerCase() !== me)).map((c) => c.issueNumber));
      decision = pickAutoRelateIssue(query, openIssues, { claimedByOther });
    }
    const targetIssue = explicitIssue ?? existingIssues[0] ?? decision.matched?.number ?? null;
    const openPrs = ghPRListMatchable(repo, 100);
    const relatedPrs = matchOpenPRs(query, openPrs, {
      limit: 5,
      minScore: 0.35,
      issueNumbers: targetIssue ? [targetIssue, ...existingIssues] : existingIssues,
      excludePrNumber: number
    });
    const linkMode = opts.partial ? "part-of" : "closes";
    let applied = false;
    const alreadyLinked = targetIssue !== null && existingIssues.includes(targetIssue) && hasShipFlowFooterLink(prView.body ?? "", targetIssue, linkMode);
    if (opts.apply) {
      if (!targetIssue) {
        emit(opts, { repo, pr: number, existingIssues, targetIssue: null, decision, relatedPrs, applied: false, alreadyLinked: false }, () => {
          console.error(`⛔ Could not auto-relate PR #${number}: ${decision.reason}.`);
          if (decision.candidates.length > 0) {
            console.error("Closest open issue(s):");
            for (const c of decision.candidates.slice(0, 3)) {
              console.error(`  • #${c.number} (${c.score.toFixed(2)}) ${c.title}`);
            }
          }
          console.error("Re-run with --issue <n> --apply to link an issue explicitly.");
        }, { pretty: true });
        process.exit(1);
      }
      if (!alreadyLinked) {
        const footer = buildShipFlowFooter(ctx.project.projectName, targetIssue, linkMode);
        const updatedBody = upsertShipFlowFooter(prView.body ?? "", footer);
        ghPREditBody(repo, number, updatedBody);
        applied = true;
        if (localRepoMatches(repo) && currentLocalBranch() === prView.headRefName) {
          recordBranchIssue(targetIssue, prView.headRefName);
        }
        syncOrcaPrOpened({
          repo,
          prNumber: number,
          prUrl: prView.url,
          issueNumber: targetIssue
        });
      }
    }
    emit(opts, { repo, pr: number, existingIssues, targetIssue, decision, relatedPrs, applied, alreadyLinked }, () => {
      if (applied && targetIssue) {
        console.log(`\uD83D\uDD17 Linked PR #${number} to #${targetIssue} (${opts.partial ? "Part of" : "Closes"} #${targetIssue}).`);
      } else if (alreadyLinked && targetIssue) {
        console.log(`✓ PR #${number} already links #${targetIssue}.`);
      } else if (targetIssue) {
        console.log(`\uD83D\uDD17 Proposed link for PR #${number}: #${targetIssue} (re-run with --apply to write).`);
      } else {
        console.log(`No unambiguous open issue match for PR #${number} (${decision.reason}).`);
      }
      if (relatedPrs.length > 0) {
        console.log(`
Related open PR(s):`);
        const prRows = relatedPrs.map((p) => [`#${p.number}`, p.score.toFixed(2), p.matchReason, p.branch, p.title]);
        for (const l of renderTable(["PR", "Score", "Match", "Branch", "Title"], prRows))
          console.log(l);
      }
    }, { pretty: true });
  }));
}
function branchAuthorEmails() {
  for (const range of ["origin/main..HEAD", "origin/master..HEAD"]) {
    try {
      const out = execSync6(`git log --format=%ae ${range}`, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
      if (out)
        return out.split(`
`);
      return [];
    } catch {}
  }
  try {
    return execSync6("git log --format=%ae -30", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim().split(`
`).filter(Boolean);
  } catch {
    return [];
  }
}
function refuseUnflaggedPipe(number) {
  console.error(`⛔ Findings are piped to \`pr post-review ${number}\` but \`--findings -\` was not passed — refusing to post a review that would drop them (issue #427).`);
  console.error(`   Re-run the SAME pipe with the flag: … | renaiss-shipflow pr post-review ${number} --findings - --verdict <v> --summary "<1-2 sentences>"`);
  console.error(`   Or write the payload to a file and pass --findings <path>. Nothing was posted.`);
  process.exit(1);
}
var STDIN_PEEK_MS = 250;
var IDLE_WATCH = {
  within: () => Promise.resolve(false),
  sawBytes: () => Promise.resolve(false),
  release: () => {}
};
function watchStdinBytes() {
  const stdin = process.stdin;
  if (stdin.isTTY)
    return IDLE_WATCH;
  let saw = false;
  let closed = false;
  let released = false;
  let wake = null;
  function release() {
    if (released)
      return;
    released = true;
    stdin.removeListener("readable", onReadable);
    stdin.removeListener("end", onClose);
    stdin.removeListener("error", onClose);
    stdin.pause();
    stdin.destroy();
  }
  function onReadable() {
    const chunk = stdin.read();
    if (chunk === null || chunk.length === 0)
      return;
    saw = true;
    release();
    wake?.();
  }
  function onClose() {
    closed = true;
    release();
    wake?.();
  }
  stdin.on("readable", onReadable);
  stdin.once("end", onClose);
  stdin.once("error", onClose);
  return {
    within(ms) {
      if (saw)
        return Promise.resolve(true);
      if (closed)
        return Promise.resolve(false);
      return new Promise((resolve5) => {
        let settled = false;
        const settle = () => {
          if (settled)
            return;
          settled = true;
          clearTimeout(timer);
          wake = null;
          if (!released) {
            if (typeof stdin.unref === "function")
              stdin.unref();
            else
              release();
          }
          resolve5(saw);
        };
        wake = settle;
        const timer = setTimeout(settle, ms);
      });
    },
    async sawBytes() {
      for (let i = 0;i < 2 && !saw && !released; i++) {
        await new Promise((r) => {
          setImmediate(r);
        });
      }
      return saw;
    },
    release
  };
}
function currentBranch() {
  return execSync6("git rev-parse --abbrev-ref HEAD").toString().trim();
}
function detectIssueFromBranch(branch) {
  const m = branch.match(/^(?:issue|fix|feat|refactor|perf|chore|docs)\/(?:issue-)?(\d+)/);
  return m ? parseInt(m[1], 10) : undefined;
}
var ACCEPTED_ISSUE_BRANCH_FORMS = "issue/<n>, fix/<n>, feat/<n>, refactor/<n>, perf/<n>, chore/<n>, docs/<n> (with optional issue- infix)";
function unlinkedPrWarning(branch) {
  return `⚠️  No linked issue: --issue was not given and branch "${branch}" carries no detectable issue number ` + `(accepted: ${ACCEPTED_ISSUE_BRANCH_FORMS}, or branch.<name>.shipflowIssue). ` + "The PR will open UNLINKED — merging it closes nothing, and any `issue wait --on` timer " + "parked on the intended issue waits forever. Pass --issue <n> to link it.";
}
function unlinkedPrStrictError(branch) {
  return `⛔ Refusing to open unlinked PR under --lint=strict: --issue was not given and branch "${branch}" carries no detectable issue number ` + `(accepted: ${ACCEPTED_ISSUE_BRANCH_FORMS}, or branch.<name>.shipflowIssue). ` + "Pass --issue <n> to link an issue, or --no-issue for a trivial/chore PR.";
}
function isVisibleSurfacePath(path) {
  const p = path.replace(/\\/g, "/");
  const lower = p.toLowerCase();
  if (/\.(tsx|jsx|vue|svelte)$/i.test(lower))
    return true;
  if (/\.(css|scss|sass|less)$/i.test(lower))
    return true;
  if (/(^|\/)(i18n|locales|messages)(\/|$)/i.test(lower))
    return true;
  if (/(^|\/)(lens|lenses|panels?)(\/|$)/i.test(lower))
    return true;
  return false;
}
function hasVisibleSurface(paths) {
  return paths.some(isVisibleSurfacePath);
}
function unlinkedVisibleSurfaceWarning(branch) {
  return `⚠️  No linked issue on a visible-surface diff: --issue was not given and branch "${branch}" carries no detectable issue number. ` + "Evidence cannot be attached until an issue is linked (`issue evidence <issue> --pr <pr>` needs an issue). " + "Pass --issue <n> (or name the branch issue/<n>, fix/issue-<n>, feat/issue-<n>, …). " + "Under --lint=strict this refuses to open the PR.";
}
function evidenceReminder(prNumber, issueNumber, surface) {
  const cmd = `renaiss-shipflow issue evidence ${issueNumber ?? prNumber} --pr ${prNumber}`;
  const shots = `${cmd} --before <before.png>... --after <after.png>... --label "<surface: state (added|updated|deleted)>"... --caption "Verified: <all states>"`;
  const tests = `${cmd} --file <test-summary.txt> --caption "Verified: <all added, deleted, and updated states>"`;
  if (surface === "visible") {
    return `\uD83D\uDCA1 evidence: attach before/after screenshots covering all possible states added, deleted, and updated in the current diff (if auth-walled, render locally in dev mode with fake data and revert any temporary stub before committing — never ask the user to sign in): ${shots}`;
  }
  if (surface === "none") {
    return `\uD83D\uDCA1 evidence: no UI change, so attach the test summary covering all states added, deleted, and updated in the diff: ${tests}`;
  }
  return `\uD83D\uDCA1 evidence: attach proof covering all possible states added, deleted, and updated in the current diff. UI change (auth-walled? local dev mode with fake data, never ask the user to sign in): ${shots} · No UI change: ${tests}`;
}
function buildShipFlowFooter(project, issueNumber, linkMode = "closes") {
  const parts = [`${SHIPFLOW_FOOTER_PREFIX}${project}`];
  if (issueNumber)
    parts.push(linkMode === "part-of" ? `Part of #${issueNumber}` : `Closes #${issueNumber}`);
  return `---
${parts.join(" · ")}`;
}
function resolutionRecipe(baseRef, root = null) {
  return [
    `Resolve each file, then stage ONLY the paths you resolved: ${anchoredGit(root, "add -- <file>…")}`,
    "  (never `git add -A` here — it clears the UNMERGED state that stops git committing conflict markers)",
    `Gate before continuing: ${recheckCommand(baseRef)}   # exit 8 = markers/unmerged remain`,
    "Then: git rebase --continue (repeat per commit), run the FULL test suite, gate again, and push --force-with-lease."
  ];
}
function recheckCommand(baseRef) {
  return `renaiss-shipflow pr conflict-check --base ${baseRef}`;
}
function anchoredGit(root, args) {
  return root ? `git -C ${shellQuote(root)} ${args}` : `git ${args}`;
}
function printedRoot() {
  try {
    return repoToplevel();
  } catch {
    return null;
  }
}
var CONFLICT_MARKER_PATTERN = "^(<{7}|\\|{7}|={7}|>{7})( |$)";
var MARKER_START = /^<{7}( |$)/;
var MARKER_END = /^>{7}( |$)/;
function parseConflictMarkerRecords(out) {
  const byPath = new Map;
  const paths = [];
  let i = 0;
  while (i < out.length) {
    const pathEnd = out.indexOf("\x00", i);
    if (pathEnd === -1)
      break;
    const path = out.slice(i, pathEnd);
    const lineEnd = out.indexOf("\x00", pathEnd + 1);
    if (lineEnd === -1)
      break;
    const line = parseInt(out.slice(pathEnd + 1, lineEnd), 10);
    const nl = out.indexOf(`
`, lineEnd + 1);
    const text2 = nl === -1 ? out.slice(lineEnd + 1) : out.slice(lineEnd + 1, nl);
    if (Number.isFinite(line)) {
      let list = byPath.get(path);
      if (!list) {
        list = [];
        byPath.set(path, list);
        paths.push(path);
      }
      list.push({ path, line, text: text2 });
    }
    if (nl === -1)
      break;
    i = nl + 1;
  }
  const hits = [];
  for (const list of byPath.values()) {
    const hasStart = list.some((h) => MARKER_START.test(h.text));
    const hasEnd = list.some((h) => MARKER_END.test(h.text));
    if (hasStart || hasEnd)
      hits.push(...list);
  }
  return { hits, paths };
}
function gitPaths(cmd) {
  try {
    const out = execSync6(`${cmd} -z`, { cwd: repoToplevel(), stdio: ["ignore", "pipe", "ignore"] }).toString();
    return { paths: out.split("\x00").filter(Boolean), ok: true, cmd };
  } catch {
    return { paths: [], ok: false, cmd };
  }
}
function changedPaths(baseRef) {
  return gitPaths(`git diff --name-only ${shellQuote(baseRef)}...HEAD`);
}
function repoToplevel() {
  let root;
  try {
    root = execSync6("git rev-parse --show-toplevel", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch (e) {
    throw new Error(`conflict-marker scan failed (git rev-parse --show-toplevel): ${e.message}`);
  }
  if (!root)
    throw new Error("conflict-marker scan failed: git reported no worktree toplevel (bare repo?)");
  return root;
}
var PATHSPEC_CHUNK_FILES = 1000;
var PATHSPEC_CHUNK_BYTES = 1e5;
function chunkPathspecs(paths, maxFiles = PATHSPEC_CHUNK_FILES, maxBytes = PATHSPEC_CHUNK_BYTES) {
  const chunks = [];
  let current = [];
  let bytes = 0;
  for (const p of paths) {
    const cost2 = Buffer.byteLength(shellQuote(p)) + 1;
    if (current.length && (current.length >= maxFiles || bytes + cost2 > maxBytes)) {
      chunks.push(current);
      current = [];
      bytes = 0;
    }
    current.push(p);
    bytes += cost2;
  }
  if (current.length)
    chunks.push(current);
  return chunks;
}
function grepConflictMarkers(root, mode, chunk) {
  const pathspec = chunk.map(shellQuote).join(" ");
  const cmd = `git --literal-pathspecs grep --text -z ${mode} -E ${shellQuote(CONFLICT_MARKER_PATTERN)} -- ${pathspec}`;
  try {
    return execSync6(cmd, { cwd: root, stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch (e) {
    if (e.status === 1)
      return "";
    throw new Error(`conflict-marker scan failed (git grep): ${e.message}`);
  }
}
function scanConflictMarkers(paths, budget) {
  if (!paths.length)
    return [];
  const root = repoToplevel();
  const hits = [];
  for (const chunk of chunkPathspecs(paths, budget?.maxFiles, budget?.maxBytes)) {
    const matched = grepConflictMarkers(root, "-l", chunk).split("\x00").filter(Boolean);
    const parsed = parseConflictMarkerRecords(grepConflictMarkers(root, "-n", chunk));
    const missed = unrecoveredMatches(matched, parsed.paths);
    if (missed.length) {
      throw new Error(`conflict-marker scan failed: git grep matched ${missed.length} file(s) whose marker lines the parse could not recover ` + `(${missed.slice(0, 5).map((p) => JSON.stringify(p)).join(", ")}${missed.length > 5 ? ", …" : ""}). ` + `The gate cannot certify a tree it could not fully read — inspect those files by hand.`);
    }
    hits.push(...parsed.hits);
  }
  return hits;
}
function unrecoveredMatches(matched, recovered) {
  const seen = new Set(recovered);
  return matched.filter((p) => !seen.has(p));
}
function rebaseInProgress() {
  let gitDir;
  try {
    gitDir = execSync6("git rev-parse --absolute-git-dir", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return null;
  }
  if (existsSync3(join4(gitDir, "rebase-merge")))
    return "rebase-merge";
  if (existsSync3(join4(gitDir, "rebase-apply")))
    return "rebase-apply";
  return null;
}
function refExists(ref) {
  try {
    execSync6(`git rev-parse --verify --quiet ${shellQuote(`${ref}^{commit}`)}`, { stdio: ["ignore", "ignore", "ignore"] });
    return true;
  } catch {
    return false;
  }
}
function rebaseOnto() {
  const state = rebaseInProgress();
  if (!state)
    return null;
  try {
    const gitDir = execSync6("git rev-parse --absolute-git-dir", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    const onto = readFileSync5(join4(gitDir, state, "onto"), "utf8").trim();
    return onto && refExists(onto) ? onto : null;
  } catch {
    return null;
  }
}
function originHeadRef() {
  try {
    const ref = execSync6("git symbolic-ref --short refs/remotes/origin/HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
    return ref && refExists(ref) ? ref : null;
  } catch {
    return null;
  }
}
function defaultBranchRef() {
  for (const candidate of ["origin/main", "origin/master"]) {
    if (refExists(candidate))
      return candidate;
  }
  return null;
}
function resolveScanBase(i) {
  if (i.onto)
    return { base: i.onto, source: "rebase-onto" };
  if (i.originHead)
    return { base: i.originHead, source: "origin-head" };
  if (i.defaultBranch)
    return { base: i.defaultBranch, source: "default-branch" };
  if (i.explicit)
    return { base: i.explicit, source: "explicit" };
  return null;
}
function syncEntryGuard(i) {
  const checkout = `git checkout ${shellQuote(i.head)}`;
  if (i.rebase) {
    const stage = anchoredGit(i.root ?? null, "add -- <file>…");
    return { ok: false, message: `A rebase (${i.rebase}) is already in progress in this worktree — PR #${i.number} can't sync until it is cleared.
` + `This is what an abandoned \`pr sync <n> --keep-conflicts\` leaves behind: HEAD is detached mid-rebase.
` + `Discard it: git rebase --abort   (or finish it: resolve, ${stage}, ${recheckCommand(i.base || "origin/<base>")}, git rebase --continue)` };
  }
  if (i.currentBranch === "HEAD") {
    return { ok: false, message: `HEAD is detached in this worktree, so PR #${i.number} ("${i.head}") is not checked out.
` + `Re-attach first: ${checkout}` };
  }
  if (i.currentBranch !== i.head) {
    return { ok: false, message: `On branch "${i.currentBranch}" but PR #${i.number} is "${i.head}". Check it out first: ${checkout}` };
  }
  return { ok: true };
}
function shouldDropApprovedLabel(i) {
  return i.pushed && i.headMoved;
}
function localHeadSha() {
  try {
    return commitSha(execSync6("git rev-parse HEAD").toString());
  } catch {
    return null;
  }
}
function dropApprovedLabelIfNeeded(i, remove) {
  const before = commitSha(i.beforeSha);
  const after = commitSha(i.afterSha);
  const headMoved = before !== null && after !== null && before !== after;
  if (!shouldDropApprovedLabel({ pushed: i.pushed, headMoved }))
    return false;
  remove();
  return true;
}

// src/commands/inbox.ts
init_pr_state();
function safeUnresolvedThreadCount(fetchThreads) {
  try {
    return { count: fetchThreads().filter((t) => !t.isResolved).length, degraded: false };
  } catch {
    return { count: 0, degraded: true };
  }
}
function gateClearanceReadFor(prNumber, intentBlocked, read) {
  return intentBlocked ? read(prNumber) : undefined;
}
function headClockReadFor(pr, me, read) {
  if (!loopReviewable(pr) || !loopReviewedHead(pr, me))
    return;
  try {
    return read(pr.number);
  } catch {
    return null;
  }
}
function inboxIntentBlocked(repo, pr, readOnly) {
  const gate = evalIntentGate(repo, pr.number, pr);
  if (gate.applyLabel && !readOnly) {
    const arm = armIntentGate(repo, pr.number, gate, liveIntentGateWriters);
    if (!arm.armed) {
      console.warn(`⚠️  ${GATE_ARM_BLOCKER} on PR #${pr.number}: ${arm.gateArmError ?? "unknown"}`);
    }
  }
  return gate.blocked;
}
function foreignPrRow(entry, cl) {
  const { pr, trusted, distrust } = entry;
  return {
    number: pr.number,
    title: pr.title,
    branch: pr.headRefName,
    base: pr.baseRefName ?? "",
    url: pr.url,
    draft: pr.isDraft,
    reviewDecision: pr.reviewDecision || "none",
    unresolvedThreads: 0,
    closesIssues: (pr.closingIssuesReferences ?? []).map((i) => i.number),
    state: cl.state,
    ciState: cl.ciState,
    approved: cl.approved,
    ageHours: Math.round(cl.ageHours),
    needsAttention: trusted && cl.needsAction && cl.state === "conflict",
    reasons: trusted ? cl.reasons : [...cl.reasons, `untrusted_head:${distrust}`],
    foreign: true,
    author: pr.author?.login ?? "",
    trustedHead: trusted,
    ...trusted ? {} : { distrust, humanOnly: true }
  };
}
function minePrRow(pr, cl, ctx) {
  const corrections = cl.state === "reporter_corrected" ? reporterCorrectionsOn(pr) : [];
  const closesIssues = (pr.closingIssuesReferences ?? []).map((i) => i.number);
  const parentIssues = linkedIssueNumbers(pr);
  let escalateOnceUnknown = false;
  const owedReason = parentIssues.length > 0 ? escalationReasonsOwed(cl).find((r) => {
    const filed = ctx.parentWasEscalatedFor(parentIssues, pr.number, r);
    if (filed === "unknown")
      escalateOnceUnknown = true;
    return filed === false;
  }) ?? null : null;
  const escalateOnce = owedReason !== null;
  return {
    number: pr.number,
    title: pr.title,
    branch: pr.headRefName,
    base: pr.baseRefName ?? "",
    url: pr.url,
    draft: pr.isDraft,
    reviewDecision: pr.reviewDecision || "none",
    unresolvedThreads: ctx.unresolvedThreads,
    closesIssues,
    state: cl.state,
    ciState: cl.ciState,
    approved: cl.approved,
    ageHours: Math.round(cl.ageHours),
    needsAttention: cl.needsAction || escalateOnce,
    reasons: cl.reasons,
    ...cl.gateAgeHours !== undefined ? { gateAgeHours: Math.round(cl.gateAgeHours) } : {},
    ...corrections.length ? {
      correction: reporterCorrectionRow(corrections[0]),
      corrections: corrections.map(reporterCorrectionRow),
      parentNeedsHuman: ctx.parentIsEscalated(parentIssues)
    } : {},
    ...escalateOnce ? { escalateOnce: true, escalateOnceReason: owedReason, parentNeedsHuman: ctx.parentIsEscalated(parentIssues) } : {},
    ...ctx.degraded ? { threadsDegraded: true } : {},
    ...escalateOnceUnknown ? { escalateOnceUnknown: true } : {},
    ...ctx.degraded || escalateOnceUnknown ? { degraded: true } : {}
  };
}
function actionableConflicts(prs) {
  return prs.filter((p) => p.state === "conflict" && !p.humanOnly).length;
}
function escalateOnceNote(row) {
  if (row.reasons.includes(REWORK_CEILING_REASON))
    return "\uD83C\uDD98 escalate once (no rework left)";
  if (row.reasons.includes(REVIEW_ROUND_CEILING_REASON))
    return "\uD83C\uDD98 escalate once (review round ceiling)";
  if (row.reasons.includes(CORRECTION_UNREADABLE_REASON))
    return "\uD83C\uDD98 escalate once (correction unreadable)";
  if (row.reasons.includes(REPORTER_GATE_STALE_REASON)) {
    return `\uD83C\uDD98 escalate once (gate stale — waiting ${Math.round(row.gateAgeHours ?? 0)}h)`;
  }
  if (row.reasons.includes(MERGED_UNREVIEWED_REASON))
    return "\uD83C\uDD98 escalate once (merged unreviewed)";
  return "\uD83C\uDD98 escalate once";
}
var PARKED_STATES = ["awaiting_review", "ci_pending", "awaiting_reporter", "awaiting_human", "merged_unreviewed"];
function parkedCount(prs) {
  return prs.filter((p) => p.needsAttention !== true && (PARKED_STATES.includes(p.state) || p.foreign === true && p.state === "reporter_corrected")).length;
}
function actionableCorrections(prs) {
  return prs.filter((p) => p.state === "reporter_corrected" && p.foreign !== true).length;
}
function actionableWip(prs) {
  return prs.filter((p) => p.foreign !== true && p.state !== "awaiting_reporter" && p.state !== "awaiting_human" && p.state !== "merged_unreviewed").length;
}
var GC_LOOKUP_BUDGET_MS = 20000;
function gcMergedLocalBranches(repo, deps = {}) {
  const {
    matches = localRepoMatches,
    candidates = localGcCandidates,
    lookup = ghPRMergedByHead,
    cleanup = cleanupMergedLocalBranch,
    isDirty = branchWorktreeDirty,
    isAncestor = isAncestorOfMergedHead,
    stillExists = localBranchExists,
    nowMs = Date.now
  } = deps;
  const empty = { cleaned: [], unpushed: [], dirty: [], failed: [], lookupsSkipped: 0 };
  try {
    if (!matches(repo))
      return empty;
    const branches = candidates();
    if (!branches.length)
      return empty;
    const deadline = nowMs() + GC_LOOKUP_BUDGET_MS;
    let lookupsSkipped = 0;
    const mergedByHead = new Map;
    for (const b of branches) {
      if (nowMs() > deadline) {
        lookupsSkipped++;
        continue;
      }
      try {
        const pr = lookup(repo, b.name);
        if (pr)
          mergedByHead.set(b.name, pr);
      } catch {}
    }
    const plan = planMergedBranchGc(branches, mergedByHead);
    const cleanable = [...plan.clean];
    const unpushed = [];
    for (const u of plan.unpushed) {
      const tip = branches.find((b) => b.name === u.name)?.tip ?? "";
      const head = mergedByHead.get(u.name)?.headRefOid ?? "";
      if (tip && head && isAncestor(tip, head))
        cleanable.push(u);
      else
        unpushed.push(u);
    }
    const cleaned = [];
    const dirty = [];
    const failed = [];
    for (const c of cleanable) {
      if (isDirty(c.name)) {
        dirty.push(c);
        continue;
      }
      cleanup(c.name);
      if (stillExists(c.name))
        failed.push(c);
      else
        cleaned.push(c);
    }
    return { cleaned, unpushed, dirty, failed, lookupsSkipped };
  } catch {
    return empty;
  }
}
var STATE_ICONS = {
  reporter_corrected: "\uD83D\uDCE3",
  awaiting_reporter: "\uD83D\uDE4B",
  conflict: "\uD83D\uDD00",
  ci_failing: "\uD83D\uDD34",
  changes_requested: "✏️",
  review_comments: "\uD83D\uDCAC",
  ci_pending: "⏳",
  approved_ready: "✅",
  awaiting_human: "\uD83D\uDC64",
  needs_review: "\uD83D\uDD0E",
  stale: "\uD83D\uDD70️",
  awaiting_review: "·",
  merged_unreviewed: "\uD83D\uDEA8"
};
function shouldReadHumanApprovers(pr) {
  if (pr.isDraft)
    return false;
  if (pr.mergeable === "CONFLICTING")
    return false;
  if (pr.reviewDecision === "APPROVED" || pr.reviewDecision === "CHANGES_REQUESTED")
    return false;
  const ci = ciStateOf(pr.statusCheckRollup);
  if (ci === "failing" || ci === "pending")
    return false;
  return true;
}
function inboxRiskOpts(repo, pr) {
  const head = commitSha(pr.headRefOid);
  if (riskGateNoticeOnHead(pr.comments, head)) {
    const meta = riskGateNoticeMeta(pr.comments, head);
    return {
      humanApproversAtHead: [],
      riskParked: true,
      ...meta ? { riskTier: meta.tier, riskReason: meta.reason } : {}
    };
  }
  if (!shouldReadHumanApprovers(pr)) {
    return { humanApproversAtHead: [], riskParked: false };
  }
  try {
    const atHead = humanApproversAtHead(ghPRReviewVerdicts(repo, pr.number), head);
    const qualified = [];
    for (const login of atHead) {
      try {
        if (hasWriteAccess(ghCollaboratorRole(repo, login)))
          qualified.push(login);
      } catch {}
    }
    return { humanApproversAtHead: qualified, riskParked: false };
  } catch {
    return { humanApproversAtHead: [], riskParked: false };
  }
}
function collectInboxPrRows(repo, me, opts) {
  const { sweepEnabled, staleHours, maxReworks, readOnly = false } = opts;
  let escalatedIssues = null;
  const parentIsEscalated = (issueNumbers) => {
    escalatedIssues ??= new Set(ghIssueListByLabel(repo, NEEDS_HUMAN_LABEL).map((i) => i.number));
    return issueNumbers.some((n) => escalatedIssues.has(n));
  };
  const parentMarkers = new Map;
  const parentReadFailed = new Set;
  const parentWasEscalatedFor = (issueNumbers, prNumber, reason) => {
    let unknown = false;
    const filed = issueNumbers.some((n) => {
      let bodies = parentMarkers.get(n);
      if (!bodies) {
        if (parentReadFailed.has(n)) {
          unknown = true;
          return false;
        }
        try {
          bodies = ghIssueComments(repo, n).filter((c) => c.viewerDidAuthor !== false).map((c) => c.body);
        } catch {
          parentReadFailed.add(n);
          unknown = true;
          console.warn(`⚠️  #${n}: could not read comments for the escalate-once key — PR #${prNumber} holds its escalation until the next tick.`);
          return false;
        }
        parentMarkers.set(n, bodies);
      }
      return bodies.some((b) => hasEscalateOnceMarker(b, prNumber, reason, repo));
    });
    if (filed)
      return true;
    return unknown ? "unknown" : false;
  };
  const minePrs = ghPRListMine(repo);
  const scanned = minePrs.map((pr) => {
    const { count: unresolvedThreads, degraded } = safeUnresolvedThreadCount(() => ghReviewThreads(repo, pr.number));
    const intentBlocked = inboxIntentBlocked(repo, pr, readOnly);
    const gateClearedAt = gateClearanceReadFor(pr.number, intentBlocked, (n) => ghIntentGateLastClearedAt(repo, n));
    const lastHeadAt = headClockReadFor(pr, me, (n) => ghPRLastHeadAt(repo, n));
    const risk = inboxRiskOpts(repo, pr);
    const trustedAppSlug = resolveIntentGateAuditAuthorSlug().slug;
    const cl = classifyPR(pr, me, {
      staleHours,
      unresolvedThreads,
      intentBlocked,
      maxReworks,
      gateClearedAt,
      headSha: pr.headRefOid,
      lastHeadAt,
      humanApproversAtHead: risk.humanApproversAtHead,
      riskParked: risk.riskParked,
      trustedAppSlug
    });
    const row = minePrRow(pr, cl, { unresolvedThreads, degraded, parentIsEscalated, parentWasEscalatedFor });
    if (risk.riskTier)
      row.riskTier = risk.riskTier;
    if (risk.riskReason)
      row.riskReason = risk.riskReason;
    return { pr, row };
  });
  if (sweepEnabled) {
    try {
      for (const entry of foreignConflictedPRs(minePrs, ghPRListAll(repo), me, { enabled: true })) {
        const foreignGated = inboxIntentBlocked(repo, entry.pr, readOnly);
        const gateClearedAt = gateClearanceReadFor(entry.pr.number, foreignGated, (n) => ghIntentGateLastClearedAt(repo, n));
        const cl = classifyPR(entry.pr, me, { staleHours, intentBlocked: foreignGated, maxReworks, gateClearedAt, headSha: entry.pr.headRefOid });
        scanned.push({ pr: entry.pr, row: foreignPrRow(entry, cl) });
      }
    } catch {}
  }
  const collections = { mergedPrs: "available" };
  try {
    for (const pr of selectMergedUnreviewed(ghPRListMineMerged(repo), { staleHours })) {
      const cl = classifyMergedUnreviewed(pr);
      scanned.push({
        pr,
        row: minePrRow(pr, cl, {
          unresolvedThreads: 0,
          degraded: false,
          parentIsEscalated,
          parentWasEscalatedFor
        })
      });
    }
  } catch {
    collections.mergedPrs = "unavailable";
  }
  const degradedInputs = [
    ...scanned.some(({ row }) => row.threadsDegraded) ? ["github-graphql"] : [],
    ...scanned.some(({ row }) => row.escalateOnceUnknown) ? ["escalate-once-markers"] : [],
    ...collections.mergedPrs === "unavailable" ? ["github-merged-prs"] : []
  ];
  return { scanned, collections, degradedInputs };
}
function registerInboxCommand(program2) {
  program2.command("inbox").description("Reconciler view: open PRs (by state: conflict / ci_failing / changes_requested / approved_ready / stale …) plus recently-merged @me PRs that bypassed the review gate (`merged_unreviewed`), and in-progress issues with new comments. With the OPT-IN repo-wide conflict sweep (`config set conflict-sweep true`, or --conflict-sweep) it also lists conflicted PRs by other authors — trusted same-repo heads only (issue #393)").option("--repo <fullname>", "Override target repo").option("--conflict-sweep", "Force the repo-wide foreign-PR conflict sweep on for this run (default: the `conflict-sweep` config key, which is off)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { project } = await loadCtx(program2);
    const repo = opts.repo ?? project.repoFullName;
    const me = ghCurrentLogin();
    const staleHours = resolveStalePrHours();
    const sweepEnabled = opts.conflictSweep === true || resolveConflictSweep();
    const maxReworks = resolveMaxFixAttempts();
    const gc = gcMergedLocalBranches(repo);
    for (const c of gc.cleaned) {
      console.warn(`\uD83E\uDDF9 ${c.name}: PR #${c.prNumber} merged externally — local branch/worktree cleaned.`);
    }
    for (const u of gc.unpushed) {
      console.warn(`⚠️  ${u.name}: PR #${u.prNumber} merged, but the local tip has commits the PR never saw — kept (unpushed work).`);
    }
    for (const d of gc.dirty) {
      console.warn(`⚠️  ${d.name}: PR #${d.prNumber} merged, but its worktree has uncommitted edits — kept (removal would destroy them).`);
    }
    for (const f of gc.failed) {
      console.warn(`⚠️  ${f.name}: PR #${f.prNumber} merged but cleanup could not remove the branch (busy worktree?) — will retry next tick.`);
    }
    if (gc.lookupsSkipped > 0) {
      console.warn(`⏱ merged-branch GC: ${gc.lookupsSkipped} candidate lookup(s) deferred to the next tick (time budget).`);
    }
    const { scanned, collections, degradedInputs } = collectInboxPrRows(repo, me, { sweepEnabled, staleHours, maxReworks });
    const prs = scanned.map((s) => s.row);
    const issues = ghIssueListByLabel(repo, IN_PROGRESS_LABEL).map((i) => {
      const reply = issueNeedsReply(i.comments ?? [], me);
      return {
        number: i.number,
        title: i.title,
        url: i.url,
        newComment: reply ? { author: reply.author?.login, at: reply.createdAt } : null,
        needsAttention: !!reply
      };
    });
    const count = (s) => prs.filter((p) => p.state === s).length;
    const degraded = prs.filter((p) => p.degraded).length;
    const threadsDegraded = prs.filter((p) => p.threadsDegraded).length;
    const summary = {
      prsNeedingAttention: prs.filter((p) => p.needsAttention).length,
      issuesNeedingAttention: issues.filter((i) => i.needsAttention).length,
      readyToMerge: count("approved_ready"),
      awaitingHuman: count("awaiting_human"),
      ciFailing: count("ci_failing"),
      changesRequested: count("changes_requested"),
      conflicts: actionableConflicts(prs),
      stale: count("stale"),
      reporterCorrected: actionableCorrections(prs),
      parked: parkedCount(prs),
      degraded,
      degradedInputs,
      escalateOnceUnknown: prs.filter((p) => p.escalateOnceUnknown).length,
      conflictSweep: sweepEnabled,
      humanOnlyConflicts: prs.filter((p) => p.humanOnly).length,
      wipActionable: actionableWip(prs),
      mergedUnreviewed: collections.mergedPrs === "unavailable" ? null : count("merged_unreviewed"),
      gcCleaned: gc.cleaned.length,
      gcUnpushedKept: gc.unpushed.length + gc.dirty.length,
      gcFailed: gc.failed.length
    };
    emit(opts, withProvenance({ repo, prs, issues, summary, gc, collections }), () => {
      console.log(`\uD83D\uDCE5 Inbox for ${repo}`);
      console.log(`Needs action: ${meter(summary.prsNeedingAttention, prs.length)} PRs · ${meter(summary.issuesNeedingAttention, issues.length)} issues · ✅ ${summary.readyToMerge} ready to merge` + (summary.awaitingHuman ? ` · \uD83D\uDC64 ${summary.awaitingHuman} waiting on a human` : ""));
      if (collections.mergedPrs === "unavailable") {
        console.log("⚠️  Merged PR scan unavailable (github-merged-prs) — this inbox is INCOMPLETE; re-read before concluding there is no work.");
      }
      if (threadsDegraded)
        console.log(`⚠️  ${threadsDegraded} PR(s) with partial review-thread data (fetch blipped) — marked "degraded".`);
      if (summary.escalateOnceUnknown) {
        console.log(`⚠️  ${summary.escalateOnceUnknown} PR(s) parked on an escalate-once key that could NOT be read — this inbox is INCOMPLETE, re-read before concluding there is no work.`);
      }
      if (summary.humanOnlyConflicts) {
        console.log(`\uD83D\uDD12 ${summary.humanOnlyConflicts} conflicted PR(s) on an untrusted head (fork / non-collaborator) — reported only, never checked out by the loop.`);
      }
      if (summary.mergedUnreviewed) {
        console.log(`\uD83D\uDEA8 ${summary.mergedUnreviewed} merged PR(s) bypassed the review gate — escalate once, never automerge.`);
      }
      if (prs.length) {
        console.log("");
        const rows = prs.map((p) => [
          `${STATE_ICONS[p.state] ?? "·"} #${p.number}`,
          p.state,
          `ci:${p.ciState}`,
          `${p.ageHours}h`,
          p.title + (p.correction ? ` \uD83D\uDCE3 @${p.correction.author} corrected the reading` : "") + (p.corrections && p.corrections.length > 1 ? ` (+${p.corrections.length - 1} more unanswered)` : "") + (p.escalateOnce ? ` ${escalateOnceNote(p)}` : "") + (p.parentNeedsHuman ? " (parent is needs-human)" : "") + (p.degraded ? " ⚠️ degraded" : "") + (p.humanOnly ? ` \uD83D\uDD12 ${p.distrust} — human only` : "") + (p.riskTier ? ` \uD83D\uDC64 ${p.riskTier}${p.riskReason ? `: ${p.riskReason}` : ""}` : "")
        ]);
        for (const l of renderTable(["PR", "State", "CI", "Age", "Title"], rows))
          console.log(`  ${l}`);
      }
      if (issues.length) {
        console.log("");
        const rows = issues.map((i) => [
          `${i.needsAttention ? "\uD83D\uDCAC" : "·"} #${i.number}`,
          i.newComment ? `@${i.newComment.author}` : "—",
          i.title
        ]);
        for (const l of renderTable(["Issue", "New comment", "Title"], rows))
          console.log(`  ${l}`);
      }
    }, { pretty: true });
  }));
}

// src/commands/loop.ts
init_config();
init_gh();

// src/loop-plan.ts
init_config();
var PLAN_ACTION_BY_STATE = {
  reporter_corrected: "rework",
  awaiting_reporter: "park",
  conflict: "resolve_conflict",
  ci_failing: "fix_ci",
  changes_requested: "address_review",
  review_comments: "address_comments",
  ci_pending: "park",
  approved_ready: "automerge",
  awaiting_human: "park",
  needs_review: "review",
  stale: "nudge",
  awaiting_review: "park",
  merged_unreviewed: "park"
};
function planAction(state, flags = {}) {
  if (flags.humanOnly)
    return "park";
  if (flags.unsatisfiable)
    return "escalate_once";
  if (flags.escalateOnce)
    return "escalate_once";
  if (flags.behindBaseOnly && state === "approved_ready")
    return "sync_no_push";
  return PLAN_ACTION_BY_STATE[state];
}
var BEHIND_BASE_RE = /behind base/i;
function isBehindBaseOnly(blockers) {
  return blockers.length === 1 && BEHIND_BASE_RE.test(blockers[0] ?? "");
}
function mergePlanFlags(decision) {
  return {
    ...decision.unsatisfiable ? { unsatisfiable: true } : {},
    ...isBehindBaseOnly(decision.blockers) ? { behindBaseOnly: true } : {}
  };
}
function resolveLoopCap() {
  const env = process.env.SHIPFLOW_LOOP_CAP;
  if (env != null && env.trim().toLowerCase() === "all")
    return "all";
  if (env != null && env !== "")
    return parseIntOr(env, 5);
  return 5;
}
function capSlots(cap) {
  return cap === "all" ? Number.MAX_SAFE_INTEGER : cap;
}
function issuePriorityLabel(issue) {
  let best = null;
  let bestRank = 0;
  for (const l of issue.labels) {
    const name = l.name.toLowerCase();
    if (!name.startsWith("priority:"))
      continue;
    const token = name.slice("priority:".length);
    const rank = token === "critical" ? 4 : token === "high" ? 3 : token === "medium" ? 2 : token === "low" ? 1 : 0;
    if (rank >= bestRank) {
      bestRank = rank;
      best = token || null;
    }
  }
  return best;
}
function deferReason(issue, filter) {
  if (isActionableForPickup(issue, filter))
    return null;
  if (filter.claimed)
    return "claimed";
  const labels = issue.labels.map((l) => l.name);
  if (labels.includes(NEEDS_HUMAN_LABEL))
    return "needs-human";
  if (labels.includes(IN_PROGRESS_LABEL))
    return "in-progress";
  if (labels.includes(WAITING_ON_LABEL))
    return "waiting-on";
  if (filter.intakeMode !== "off" && labels.includes(NEEDS_REPORTER_APPROVAL_LABEL)) {
    return "needs-reporter-approval";
  }
  if (filter.label) {
    const wanted = filter.label.trim().toLowerCase();
    if (!labels.some((name) => name.trim().toLowerCase() === wanted))
      return "label-filter";
  }
  if (filter.assignee) {
    const wanted = filter.assignee.trim().toLowerCase();
    if (!issue.assignees.some((a) => String(a.login ?? "").trim().toLowerCase() === wanted)) {
      return "unassigned";
    }
  }
  if (filter.sliceMergedParents && isSliceMergedParked(issue, filter.sliceMergedParents, filter.openIssues ?? [], filter)) {
    return "slice-merged";
  }
  return "filtered";
}
function planReconcile(prs) {
  return prs.map((p) => {
    const action = planAction(p.state, {
      escalateOnce: p.escalateOnce,
      humanOnly: p.humanOnly,
      unsatisfiable: p.unsatisfiable,
      behindBaseOnly: p.behindBaseOnly
    });
    return {
      number: p.number,
      state: p.state,
      action,
      ...p.escalateOnce ? { escalateOnce: true } : {},
      ...p.unsatisfiable ? { unsatisfiable: true } : {}
    };
  });
}
function planAdmission(opts) {
  const deferred = [];
  const candidates = [];
  for (const issue of opts.issues) {
    const filter = {
      claimed: opts.claimed.has(issue.number),
      assignee: opts.assignee,
      intakeMode: opts.intakeMode,
      label: opts.label,
      sliceMergedParents: opts.sliceMergedParents,
      openIssues: opts.issues,
      claimedNumbers: opts.claimed
    };
    const reason = deferReason(issue, filter);
    if (reason) {
      deferred.push({ number: issue.number, reason });
      continue;
    }
    candidates.push(issue);
  }
  const ordered = sortIssuesForPickup(candidates);
  if (opts.mode === "fix") {
    for (const issue of ordered) {
      deferred.push({ number: issue.number, reason: "fix-mode" });
    }
    return { admit: [], deferred };
  }
  const wipSlots = Math.max(0, opts.wipLimit - opts.wipActionable);
  const slots = Math.min(capSlots(opts.cap), wipSlots);
  const overflowReason = wipSlots <= capSlots(opts.cap) ? "wip-limit" : "over-cap";
  const admit = [];
  for (const [i, issue] of ordered.entries()) {
    if (i < slots) {
      admit.push({ number: issue.number, title: issue.title, priority: issuePriorityLabel(issue) });
    } else {
      deferred.push({ number: issue.number, reason: overflowReason });
    }
  }
  return { admit, deferred };
}
function buildLoopPlan(input) {
  const { admit, deferred } = planAdmission({
    issues: input.issues,
    claimed: input.claimed,
    cap: input.policies.cap,
    wipActionable: input.wipActionable,
    wipLimit: input.policies.wipLimit,
    assignee: input.assignee,
    intakeMode: input.intakeMode,
    label: input.label,
    sliceMergedParents: input.sliceMergedParents,
    mode: input.policies.mode
  });
  return {
    policies: input.policies,
    reconcile: planReconcile(input.prs),
    admit,
    deferred
  };
}

// src/commands/loop.ts
init_pr_state();
init_helpers();
function registerLoopCommand(program2) {
  const loop = program2.command("loop").description("Autonomous loop planner");
  loop.command("plan").description("Tick decision table: classifyPR state → action. Admit list is read-only (never claims)").option("--repo <fullname>", "Override target repo").option("--conflict-sweep", "Include foreign conflicted PRs (same as inbox)").option("--mode <mode>", `Loop operating mode: ${LOOP_MODES.join(" | ")} (fix reconciles existing PRs only — no new issue admission or bug sweep)`).option("--fix-only", "Shorthand for --mode fix (reconcile/fix existing PRs only)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    let loopMode;
    if (opts.mode !== undefined) {
      const normalized = opts.mode.trim().toLowerCase();
      if (!LOOP_MODES.includes(normalized)) {
        console.error(`Unknown loop mode "${opts.mode}" — valid: ${LOOP_MODES.join(", ")}.`);
        process.exit(1);
      }
      if (opts.fixOnly && normalized !== "fix") {
        console.error(`Conflicting flags: --fix-only cannot be combined with --mode ${normalized}.`);
        process.exit(1);
      }
      loopMode = normalized;
    } else if (opts.fixOnly) {
      loopMode = "fix";
    } else {
      loopMode = resolveLoopMode();
    }
    const ctx = await loadCtx(program2);
    const repo = opts.repo ?? ctx.project.repoFullName;
    const me = ghCurrentLogin();
    const staleHours = resolveStalePrHours();
    const sweepEnabled = opts.conflictSweep === true || resolveConflictSweep();
    const maxReworks = resolveMaxFixAttempts();
    const policy = resolveMergePolicy();
    const requireCi = resolveRequireCi();
    const pickupScope = resolvePickupScope();
    const policies = {
      mergePolicy: policy,
      requireCi,
      cap: resolveLoopCap(),
      wipLimit: resolveWipLimit(),
      pickupScope,
      intentGate: resolveIntentGateMode(),
      ...loopMode === "fix" ? { mode: "fix" } : {}
    };
    const { scanned, collections: prCollections, degradedInputs } = collectInboxPrRows(repo, me, { sweepEnabled, staleHours, maxReworks, readOnly: true });
    const prs = scanned.map(({ pr, row }) => {
      let extra = {};
      if (row.state === "approved_ready") {
        const freshness = ghPRFreshness(repo, pr);
        extra = mergePlanFlags(mergeDecision(pr, me, {
          policy,
          requireCi,
          staleHours,
          unresolvedThreads: row.unresolvedThreads,
          intentBlocked: row.reasons.includes(REPORTER_REVIEW_REASON),
          behindBy: freshness.behindBy,
          freshnessUnresolvable: freshness.unresolvable,
          headSha: pr.headRefOid,
          trustedAppSlug: resolveIntentGateAuditAuthorSlug().slug
        }));
      }
      return {
        number: row.number,
        state: row.state,
        ...row.escalateOnce ? { escalateOnce: true } : {},
        ...row.humanOnly ? { humanOnly: true } : {},
        ...extra
      };
    });
    let assignee;
    if (pickupScope === "assigned") {
      assignee = resolveMeLogin("loop plan under pickup-scope=assigned (set pickup-scope all to widen)");
    }
    const open = ghIssueListWithAssociations(repo, 200, assignee);
    let claimed = new Set;
    let claimsStatus = "available";
    try {
      const claims = await ctx.client.listClaims(ctx.creds.org, ctx.project.projectId);
      claimed = new Set(claims.filter((c) => c.repo === repo).map((c) => c.issueNumber));
    } catch {
      claimsStatus = "unavailable";
      degradedInputs.push("claims-api");
      console.warn("⚠️ claims API unreachable — treating issues as unclaimed for the plan (read-only; nothing claimed).");
    }
    const collections = { ...prCollections, claims: claimsStatus };
    const sliceMergedParents = ghMergedPartOfParents(repo);
    const { reconcile, admit, deferred } = buildLoopPlan({
      policies,
      prs,
      issues: open,
      claimed,
      wipActionable: actionableWip(scanned.map((s) => s.row)),
      intakeMode: resolveIntakeApproval(),
      assignee,
      sliceMergedParents
    });
    emit(opts, withProvenance({ policies, reconcile, admit, deferred, collections, degradedInputs }), () => {
      console.log(`\uD83D\uDCCB Loop plan for ${repo}`);
      if (collections.mergedPrs === "unavailable") {
        console.log("⚠️  Merged PR scan unavailable (github-merged-prs) — this plan is INCOMPLETE; re-read before concluding there is no work.");
      }
      const otherDegraded = degradedInputs.filter((input) => input !== "github-merged-prs");
      if (otherDegraded.length) {
        console.log(`⚠️  Degraded input(s): ${otherDegraded.join(", ")} — this plan is INCOMPLETE; re-read before concluding there is no work.`);
      }
      console.log(`Policies: merge-policy=${policies.mergePolicy} · require-ci=${policies.requireCi} · cap=${policies.cap} · wip-limit=${policies.wipLimit} · pickup-scope=${policies.pickupScope} · intent-gate=${policies.intentGate}${policies.mode === "fix" ? " · mode=fix (reconcile/fix existing PRs only)" : ""}`);
      if (reconcile.length) {
        console.log("");
        const rows = reconcile.map((r) => [
          `#${r.number}`,
          r.state,
          r.action + (r.escalateOnce ? " · escalateOnce" : "") + (r.unsatisfiable ? " · unsatisfiable" : "")
        ]);
        for (const l of renderTable(["PR", "State", "Action"], rows))
          console.log(`  ${l}`);
      } else if (policies.mode === "fix") {
        console.log(`
Fix mode: no open PRs need fixes (new issue admission and bug sweep skipped).`);
      }
      if (admit.length) {
        console.log("");
        const rows = admit.map((a) => [`#${a.number}`, a.priority ?? "—", a.title]);
        for (const l of renderTable(["Admit", "Priority", "Title"], rows))
          console.log(`  ${l}`);
      }
      if (deferred.length) {
        console.log("");
        const rows = deferred.map((d) => [`#${d.number}`, d.reason]);
        for (const l of renderTable(["Deferred", "Reason"], rows))
          console.log(`  ${l}`);
      }
    }, { pretty: true });
  }));
}

// src/commands/features.ts
init_helpers();

// src/feature-map.ts
var FEATURE_MAP_EMPTY_ERROR = "feature map loaded empty — 0 features is a failed load, not an empty project";
var FEATURE_MAP_EMPTY_DEP = "empty-map";
function featureMapEmptyEnvelope() {
  return { error: FEATURE_MAP_EMPTY_ERROR, features: {}, degraded: [FEATURE_MAP_EMPTY_DEP] };
}
function featureRecord(fm) {
  const features = fm?.features;
  if (!features || typeof features !== "object" || Array.isArray(features))
    return {};
  return features;
}
function verdictForFeatureMapping(fm) {
  if (Object.keys(featureRecord(fm)).length === 0)
    return { status: "empty" };
  return { status: "ok", mapping: fm };
}

// src/commands/regression.ts
init_output();
init_project();
init_helpers();
import { execSync as execSync7 } from "node:child_process";
var REF_RESOLUTION_ERROR = "Failed to resolve git HEAD ref. Ensure you are in a git repository with at least one commit, or pass --ref explicitly.";
function resolveRef(explicit, runGit = () => execSync7("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim()) {
  if (explicit)
    return explicit;
  let ref = "";
  try {
    ref = runGit();
  } catch {
    throw new Error(REF_RESOLUTION_ERROR);
  }
  if (!ref)
    throw new Error(REF_RESOLUTION_ERROR);
  return ref;
}
var TERMINAL_STATUSES = ["success", "failure", "skipped"];
function isTerminalStatus(status) {
  return TERMINAL_STATUSES.includes(status);
}
function exitCodeForStatus(status) {
  return status === "failure" ? 1 : 0;
}
function statusGlyph(status) {
  return status === "success" ? "✅" : status === "failure" ? "\uD83D\uDD34" : status === "skipped" ? "⏭️" : "⏳";
}
function formatResultSummary(res) {
  const r = res.result ?? {};
  const status = typeof r.status === "string" ? r.status : "unknown";
  const lines = [`${statusGlyph(status)} Regression ${res.executionId}: ${status}`];
  const passed = typeof r.passed_tests === "number" ? r.passed_tests : undefined;
  const total = typeof r.total_tests === "number" ? r.total_tests : undefined;
  if (passed !== undefined && total !== undefined && total > 0)
    lines.push(`  ${meter(passed, total)} passed`);
  const counts = [];
  if (typeof r.passed_tests === "number")
    counts.push(`${r.passed_tests} passed`);
  if (typeof r.failed_tests === "number")
    counts.push(`${r.failed_tests} failed`);
  if (typeof r.skipped_tests === "number" && r.skipped_tests > 0)
    counts.push(`${r.skipped_tests} skipped`);
  if (typeof r.total_tests === "number")
    counts.push(`${r.total_tests} total`);
  if (counts.length)
    lines.push(`  ${counts.join(", ")}`);
  if (typeof r.errorMessage === "string" && r.errorMessage)
    lines.push(`  ${r.errorMessage}`);
  return lines.join(`
`);
}
function pendingResult(execId, errorMessage) {
  return {
    executionId: execId,
    workflowType: "test_runner",
    repo: "",
    result: { status: "in_progress", ...errorMessage ? { errorMessage } : {} }
  };
}
async function pollUntilTerminal(client, org, execId, opts) {
  const sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  const now = opts.now ?? (() => Date.now());
  const deadline = now() + opts.timeoutMs;
  let lastResult;
  let lastError;
  for (;; ) {
    try {
      const result = await client.getExecutionResult(org, execId);
      lastResult = result;
      lastError = undefined;
      const status = String(result.result?.status ?? "");
      if (isTerminalStatus(status))
        return { result, timedOut: false };
    } catch (e) {
      lastError = e instanceof Error ? e.message : String(e);
    }
    if (now() >= deadline) {
      return { result: lastResult ?? pendingResult(execId, lastError), timedOut: true, lastError };
    }
    await sleep(opts.intervalMs);
  }
}
async function fetchAndReport(client, org, execId, opts = {}) {
  const log = opts.log ?? console.log;
  const res = await client.getExecutionResult(org, execId);
  if (opts.json)
    log(JSON.stringify(res));
  else if (opts.yaml)
    log(toYamlString(res));
  else
    log(formatResultSummary(res));
  return exitCodeForStatus(String(res.result?.status ?? ""));
}
async function waitAndReport(client, org, execId, opts) {
  const log = opts.log ?? console.log;
  const { result, timedOut, lastError } = await pollUntilTerminal(client, org, execId, {
    timeoutMs: opts.timeoutMs,
    intervalMs: opts.intervalMs,
    sleep: opts.sleep,
    now: opts.now
  });
  if (opts.json) {
    log(JSON.stringify(result));
  } else if (opts.yaml) {
    log(toYamlString(result));
  } else {
    log(formatResultSummary(result));
    if (timedOut) {
      log(`  timed out after ${Math.round(opts.timeoutMs / 1000)}s waiting for a terminal status`);
      if (lastError)
        log(`  last error while polling: ${lastError}`);
    }
  }
  if (timedOut)
    return 1;
  return exitCodeForStatus(String(result.result?.status ?? ""));
}
function registerRegressionCommand(program2) {
  const regression = program2.command("regression").description("Trigger ShipFlow's server-side regression test_runner. Exercises the project's " + "configured test environment (per-branch testing needs preview deploys — a separate server change).").option("--ref <sha>", "Ref to test (defaults to current HEAD)").option("--preview-url <url>", "Preview-deploy URL to run against (must match the environment previewUrlPatterns allowlist)").option("--wait", "Poll until the run finishes; exit non-zero on failure or timeout").option("--timeout <sec>", "Max seconds to wait with --wait", "600").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client } = loadJwtCtx(program2);
    let ref;
    try {
      ref = resolveRef(opts.ref);
    } catch (e) {
      console.error(`Error: ${e instanceof Error ? e.message : String(e)}`);
      process.exit(1);
    }
    const project = await resolveProject(client, creds);
    const params = { repo: project.repoFullName, ref };
    if (opts.previewUrl)
      params.preview_url = opts.previewUrl;
    const trigger = await client.triggerWorkflow(creds.org, project.projectId, "test_runner", params);
    const execId = trigger.executionId;
    if (!opts.wait) {
      emit(opts, trigger, () => console.log(`Regression run queued: ${execId}`));
      return;
    }
    const timeoutSec = Number(opts.timeout) > 0 ? Number(opts.timeout) : 600;
    if (!opts.json && !opts.yaml)
      console.log(`Regression run queued: ${execId} — waiting up to ${timeoutSec}s...`);
    const code = await waitAndReport(client, creds.org, execId, {
      json: opts.json,
      yaml: opts.yaml,
      timeoutMs: timeoutSec * 1000,
      intervalMs: 5000
    });
    process.exit(code);
  }));
  regression.command("status <executionId>").description("Fetch and print the result of a prior regression run (non-zero exit on failure)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (executionId, opts) => {
    const { creds, client } = loadJwtCtx(program2);
    const code = await fetchAndReport(client, creds.org, executionId, { json: opts.json, yaml: opts.yaml });
    process.exit(code);
  }));
}

// src/commands/features.ts
var GENERATE_DEFAULT_TIMEOUT_SEC = 1200;
var GENERATE_POLL_INTERVAL_MS = 5000;
function printFeatureMap(fm, features, keys) {
  if (!keys.length) {
    console.log("No feature map for this project yet. Run `renaiss-shipflow features generate`.");
    return;
  }
  const byCat = new Map;
  for (const k of keys) {
    const cat = features[k].category || "uncategorized";
    if (!byCat.has(cat))
      byCat.set(cat, []);
    byCat.get(cat).push(k);
  }
  console.log(`\uD83D\uDDFA️  Feature map — ${keys.length} feature(s)${fm.lastUpdated ? ` (updated ${fm.lastUpdated})` : ""}`);
  for (const [cat, ks] of [...byCat].sort((a, b) => a[0].localeCompare(b[0]))) {
    console.log(`
${cat}`);
    const rows = ks.sort().map((k) => {
      const f = features[k];
      const paths = f.paths ?? [];
      const shown = paths.length ? paths.slice(0, 3).join(", ") + (paths.length > 3 ? " …" : "") : "";
      return [f.name || k, f.test_priority ?? "", shown];
    });
    for (const l of renderTable(["Feature", "Priority", "Paths"], rows))
      console.log(`  ${l}`);
  }
}
function realCategories(features) {
  return [...new Set(Object.values(features).map((f) => f.category).filter((c) => Boolean(c)))].sort();
}
function emitMappingOrEmpty(opts, fm) {
  const verdict = verdictForFeatureMapping(fm);
  if (verdict.status === "empty") {
    const envelope = featureMapEmptyEnvelope();
    emit(opts, envelope, () => {
      console.error(`Error: ${envelope.error}`);
    }, { pretty: true });
    process.exit(UNEXPECTED_EXIT_CODE);
  }
  const features = verdict.mapping.features ?? {};
  const categoryLower = opts.category?.toLowerCase();
  const keys = Object.keys(features).filter((k) => !categoryLower || (features[k].category ?? "").toLowerCase() === categoryLower);
  const jsonOut = opts.category ? { ...verdict.mapping, features: Object.fromEntries(keys.map((k) => [k, features[k]])), category: opts.category } : verdict.mapping;
  if (opts.category && !keys.length) {
    console.error(`No category "${opts.category}". Categories: ${realCategories(features).join(", ")}`);
  }
  emit(opts, jsonOut, () => {
    if (opts.category && !keys.length)
      return;
    printFeatureMap(fm, features, keys);
  }, { pretty: true });
}
function flagsFrom(opts, cmd) {
  const g = typeof cmd?.optsWithGlobals === "function" ? cmd.optsWithGlobals() : {};
  return {
    json: Boolean(opts.json || g.json),
    yaml: Boolean(opts.yaml || g.yaml),
    timeout: opts.timeout || g.timeout
  };
}
function registerFeaturesCommand(program2) {
  const features = program2.command("features").description("ShipFlow's feature map for this project (features → file paths/test info) — the reviewer's whole-system view").option("--json", "Output the raw feature map").option("--yaml", "Output YAML").option("--category <name>", "Filter to one category (case-insensitive)").action(runAction(async (opts) => {
    const { creds, client, project } = await loadCtx(program2);
    const fm = await client.getFeatureMapping(creds.org, project.projectId);
    emitMappingOrEmpty(opts, fm);
  }));
  features.enablePositionalOptions();
  features.command("generate").description("Regenerate the feature map (POST + poll) so the loop is not dashboard-bound").option("--json", "Output JSON").option("--yaml", "Output YAML").option("--timeout <sec>", "Max seconds to wait for generation", String(GENERATE_DEFAULT_TIMEOUT_SEC)).action(runAction(async (opts, cmd) => {
    const flags = flagsFrom(opts, cmd);
    const { creds, client, project } = await loadCtx(program2);
    const trigger = await client.generateFeatureMapping(creds.org, project.projectId);
    const execId = trigger?.executionId;
    if (!execId)
      throw new Error("feature map generate returned no executionId");
    const timeoutSec = Number(flags.timeout) > 0 ? Number(flags.timeout) : GENERATE_DEFAULT_TIMEOUT_SEC;
    if (!flags.json && !flags.yaml) {
      console.log(`Feature map generate queued: ${execId} — waiting up to ${timeoutSec}s...`);
    }
    const { result, timedOut, lastError } = await pollUntilTerminal(client, creds.org, execId, {
      timeoutMs: timeoutSec * 1000,
      intervalMs: GENERATE_POLL_INTERVAL_MS
    });
    const status = String(result?.result?.status ?? "");
    if (timedOut) {
      const error = lastError ? `timed out after ${timeoutSec}s waiting for feature map generation (${lastError})` : `timed out after ${timeoutSec}s waiting for feature map generation`;
      emit(flags, { error, executionId: execId, status: status || "in_progress" }, () => {
        console.error(`Error: ${error}`);
      }, { pretty: true });
      process.exit(1);
    }
    if (status === "failure") {
      const error = String(result?.result?.errorMessage ?? "feature map generation failed");
      emit(flags, { error, executionId: execId, status }, () => {
        console.error(`Error: ${error}`);
      }, { pretty: true });
      process.exit(1);
    }
    const fm = await client.getFeatureMapping(creds.org, project.projectId);
    const verdict = verdictForFeatureMapping(fm);
    if (verdict.status === "empty") {
      const envelope = { ...featureMapEmptyEnvelope(), executionId: execId, status };
      emit(flags, envelope, () => {
        console.error(`Error: ${envelope.error}`);
      }, { pretty: true });
      process.exit(UNEXPECTED_EXIT_CODE);
    }
    const mapping = verdict.mapping;
    const jsonOut = { executionId: execId, status, ...mapping };
    const featureRecord2 = mapping.features ?? {};
    emit(flags, jsonOut, () => {
      console.log(`Feature map generated (${execId})`);
      printFeatureMap(mapping, featureRecord2, Object.keys(featureRecord2));
    }, { pretty: true });
  }));
}

// src/commands/priorities.ts
init_helpers();

// src/priorities.ts
init_sh();
import { existsSync as existsSync4, readFileSync as readFileSync6 } from "node:fs";
import { join as join5 } from "node:path";
var PRIORITIES_DOC_RELPATH = "docs/PRIORITIES.md";
function tableCells(line) {
  const t = line.trim();
  if (!t.startsWith("|") || !t.endsWith("|") || t.length < 2)
    return null;
  return t.slice(1, -1).split("|").map((c) => c.trim());
}
var isDividerRow = (cells) => cells.every((c) => /^:?-{3,}:?$/.test(c));
function parseWorkClasses(markdown) {
  const lines = markdown.split(`
`);
  let inTable = false;
  const classes = [];
  for (const line of lines) {
    const cells = tableCells(line);
    if (!cells) {
      if (inTable && classes.length)
        break;
      inTable = false;
      continue;
    }
    if (!inTable) {
      if (cells.some((c) => c.toLowerCase().replace(/\s+/g, " ").includes("work class")))
        inTable = true;
      continue;
    }
    if (isDividerRow(cells))
      continue;
    const rawRank = cells[0] ?? "";
    if (!/^\d+$/.test(rawRank))
      continue;
    classes.push({
      rank: Number.parseInt(rawRank, 10),
      workClass: cells[1] ?? "",
      wipShare: cells[2] ?? "",
      notes: cells[3] ?? ""
    });
  }
  return classes;
}
function repoRoot() {
  try {
    return _exec("git rev-parse --show-toplevel", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim() || process.cwd();
  } catch {
    return process.cwd();
  }
}
function loadPrioritiesDoc(root = repoRoot()) {
  const path = join5(root, PRIORITIES_DOC_RELPATH);
  if (!existsSync4(path))
    return { found: false, path, classes: [] };
  const classes = parseWorkClasses(readFileSync6(path, "utf8"));
  if (!classes.length) {
    return {
      found: true,
      path,
      classes,
      warning: "doc exists but no ordered work-class table parsed — treat as off-doc (escalate as today)"
    };
  }
  return { found: true, path, classes };
}

// src/commands/priorities.ts
function registerPrioritiesCommand(program2) {
  program2.command("priorities").description(`Standing priorities doc (${PRIORITIES_DOC_RELPATH}) consulted at loop intake — greenlit work classes + WIP share (human-edited only)`).option("--json", "Output the parsed doc as JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const doc = loadPrioritiesDoc();
    emit(opts, doc, () => {
      if (!doc.found) {
        console.log(`No standing priorities doc at ${PRIORITIES_DOC_RELPATH} — loop intake escalates product-priority sign-off as before.`);
        return;
      }
      if (doc.warning) {
        console.log(`⚠️  ${doc.warning}`);
        console.log(`   ${doc.path}`);
        return;
      }
      console.log(`\uD83D\uDCCB Standing priorities — ${doc.classes.length} greenlit work class(es) (${PRIORITIES_DOC_RELPATH}, human-edited only)`);
      const rows = doc.classes.map((c) => [String(c.rank), c.workClass, c.wipShare, c.notes]);
      for (const l of renderTable(["#", "Work class", "WIP share", "Notes"], rows))
        console.log(`  ${l}`);
      console.log(`
Greenlit class + normal slice → intake may proceed; deploy-blast-radius work ALWAYS needs per-item sign-off; off-doc work escalates as today (#211).`);
    }, { pretty: true });
  }));
}

// src/commands/config.ts
init_config();
init_helpers();
var SETTINGS = [
  {
    key: "auto-issue",
    field: "autoIssue",
    set: (v, c) => String(c.autoIssue = parseBoolStrict("auto-issue", v)),
    effective: resolveAutoIssue
  },
  {
    key: "issue-track",
    field: "issueTrack",
    set: (v, c) => {
      const m = v.trim().toLowerCase();
      if (!ISSUE_TRACK_MODES.includes(m))
        throw new Error(`issue-track must be one of: ${ISSUE_TRACK_MODES.join(", ")}`);
      return c.issueTrack = m;
    },
    effective: resolveIssueTrack
  },
  {
    key: "auto-relate-pr",
    field: "autoRelatePr",
    set: (v, c) => String(c.autoRelatePr = parseBoolStrict("auto-relate-pr", v)),
    effective: resolveAutoRelatePr
  },
  {
    key: "auto-pr",
    field: "autoPr",
    set: (v, c) => String(c.autoPr = parseBoolStrict("auto-pr", v)),
    effective: resolveAutoPr
  },
  {
    key: "auto-fix",
    field: "autoFix",
    set: (v, c) => String(c.autoFix = parseBoolStrict("auto-fix", v)),
    effective: resolveAutoFix
  },
  {
    key: "loop-mode",
    field: "loopMode",
    set: (v, c) => {
      const m = v.trim().toLowerCase();
      if (!LOOP_MODES.includes(m))
        throw new Error(`loop-mode must be one of: ${LOOP_MODES.join(", ")}`);
      return c.loopMode = m;
    },
    effective: resolveLoopMode
  },
  {
    key: "live-reload",
    field: "liveReload",
    set: (v, c) => String(c.liveReload = parseBoolStrict("live-reload", v)),
    effective: resolveLiveReload
  },
  {
    key: "require-ci",
    field: "requireCi",
    set: (v, c) => String(c.requireCi = parseBoolStrict("require-ci", v)),
    effective: resolveRequireCi
  },
  {
    key: "merge-policy",
    field: "mergePolicy",
    set: (v, c) => {
      const p = v.trim();
      if (!MERGE_POLICIES.includes(p))
        throw new Error(`merge-policy must be one of: ${MERGE_POLICIES.join(", ")}`);
      return c.mergePolicy = p;
    },
    effective: resolveMergePolicy
  },
  {
    key: "max-fix-attempts",
    field: "maxFixAttempts",
    set: (v, c) => String(c.maxFixAttempts = parseIntStrict("max-fix-attempts", v)),
    effective: resolveMaxFixAttempts
  },
  {
    key: "wip-limit",
    field: "wipLimit",
    set: (v, c) => String(c.wipLimit = parseIntStrict("wip-limit", v)),
    effective: resolveWipLimit
  },
  {
    key: "stale-pr-hours",
    field: "stalePrHours",
    set: (v, c) => String(c.stalePrHours = parseIntStrict("stale-pr-hours", v)),
    effective: resolveStalePrHours
  },
  {
    key: "bug-hunt",
    field: "bugHunt",
    set: (v, c) => String(c.bugHunt = parseBoolStrict("bug-hunt", v)),
    effective: resolveBugHunt
  },
  {
    key: "bug-hunt-cap",
    field: "bugHuntCap",
    set: (v, c) => String(c.bugHuntCap = parseIntStrict("bug-hunt-cap", v)),
    effective: resolveBugHuntCap
  },
  {
    key: "require-review",
    field: "requireReview",
    set: (v, c) => String(c.requireReview = parseBoolStrict("require-review", v)),
    effective: resolveRequireReview
  },
  {
    key: "signoff-owner",
    field: "signoffOwner",
    set: (v, c) => c.signoffOwner = v.trim().replace(/^@/, ""),
    effective: resolveSignoffOwner
  },
  {
    key: "conflict-sweep",
    field: "conflictSweep",
    set: (v, c) => String(c.conflictSweep = parseBoolStrict("conflict-sweep", v)),
    effective: resolveConflictSweep
  },
  {
    key: "pickup-scope",
    field: "pickupScope",
    set: (v, c) => {
      const m = v.trim();
      if (!PICKUP_SCOPES.includes(m))
        throw new Error(`pickup-scope must be one of: ${PICKUP_SCOPES.join(", ")}`);
      return c.pickupScope = m;
    },
    effective: resolvePickupScope
  },
  {
    key: "intent-gate",
    field: "intentGate",
    set: (v, c) => {
      const m = v.trim();
      if (!INTENT_GATE_MODES.includes(m))
        throw new Error(`intent-gate must be one of: ${INTENT_GATE_MODES.join(", ")}`);
      return c.intentGate = m;
    },
    effective: resolveIntentGateMode
  },
  {
    key: "intake-approval",
    field: "intakeApproval",
    set: (v, c) => {
      const m = v.trim().toLowerCase();
      if (!INTAKE_APPROVAL_MODES.includes(m))
        throw new Error(`intake-approval must be one of: ${INTAKE_APPROVAL_MODES.join(", ")}`);
      return c.intakeApproval = m;
    },
    effective: resolveIntakeApproval
  },
  {
    key: "loop-worker-model",
    field: "loopWorkerModel",
    set: (v, c) => c.loopWorkerModel = v.trim(),
    effective: resolveLoopWorkerModel
  },
  {
    key: "cli-drift-poll-seconds",
    field: "cliDriftPollSeconds",
    set: (v, c) => String(c.cliDriftPollSeconds = parseIntStrict("cli-drift-poll-seconds", v)),
    effective: resolveCliDriftPollSeconds
  },
  {
    key: "app-slug",
    field: "appSlug",
    set: (v, c) => {
      const s = v.trim().replace(/^@/, "");
      if (!isValidAppSlug(s))
        throw new Error(`app-slug must be a GitHub App slug (letters, digits, single hyphens), got: ${v}`);
      return c.appSlug = s;
    },
    effective: () => resolveIntentGateAuditAuthorSlug().slug
  }
];
var byKey = new Map(SETTINGS.map((s) => [s.key, s]));
var KEYS = SETTINGS.map((s) => s.key);
function unknownKey(key, json) {
  const message2 = `Unknown key: ${key} (supported: ${KEYS.join(", ")})`;
  if (json)
    console.log(JSON.stringify({ error: message2 }));
  else
    console.error(message2);
  process.exit(1);
}
function registerConfigCommand(program2) {
  const config = program2.command("config").description("Get/set ShipFlow CLI preferences");
  config.command("set <key> <value>").description(`Set a preference. Keys: ${KEYS.join(", ")}`).option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((key, value, opts) => {
    const s = byKey.get(key) ?? unknownKey(key, opts.json);
    const cfg = loadConfig();
    let echo;
    try {
      echo = s.set(value, cfg);
    } catch (e) {
      let message2 = e.message;
      if (value.trim().toLowerCase() === "unset") {
        message2 += ` — to restore the default, run: renaiss-shipflow config unset ${key}`;
      }
      if (opts.json) {
        console.log(JSON.stringify({ error: message2 }));
      } else {
        console.error(message2);
      }
      process.exit(1);
    }
    saveConfig(cfg);
    emit(opts, { [s.field]: s.effective() ?? null }, () => console.log(`${key} = ${echo}`));
  }));
  config.command("unset <key>").description("Restore a preference to its default (removes the stored value; env vars still override)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((key, opts) => {
    const s = byKey.get(key) ?? unknownKey(key, opts.json);
    const cfg = loadConfig();
    if (Object.hasOwn(cfg, s.field)) {
      delete cfg[s.field];
      saveConfig(cfg);
    }
    const v = s.effective();
    emit(opts, { [s.field]: v ?? null }, () => console.log(`${key} = ${v === undefined ? "unset" : String(v)}`));
  }));
  config.command("get <key>").description("Read a preference (env vars override stored config)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((key, opts) => {
    const s = byKey.get(key) ?? unknownKey(key, opts.json);
    const v = s.effective();
    emit(opts, { [s.field]: v ?? null }, () => console.log(v === undefined ? "unset" : String(v)));
  }));
  config.command("list").description("Show all preferences (effective values)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((opts) => {
    const obj = {};
    for (const s of SETTINGS)
      obj[s.field] = s.effective() ?? null;
    emit(opts, obj, () => {
      const rows = SETTINGS.map((s) => {
        const v = s.effective();
        return [s.key, v === undefined ? "unset" : String(v)];
      });
      for (const l of renderTable(["Key", "Value"], rows))
        console.log(l);
    }, { pretty: true });
  }));
}

// src/commands/claims.ts
init_helpers();
function registerClaimsCommand(program2) {
  program2.command("claims").description("List active agent claims (who is working on what)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client, project } = await loadCtx(program2);
    const claims = await client.listClaims(creds.org, project.projectId);
    emit(opts, { claims }, () => {
      if (claims.length === 0) {
        console.log("No active claims — every open issue is up for grabs.");
        return;
      }
      const rows = claims.map((c) => [
        `#${c.issueNumber}`,
        c.repo,
        c.agent ? `${c.actor} (${c.agent})` : c.actor,
        c.expiresAt
      ]);
      for (const l of renderTable(["Issue", "Repo", "Actor", "Expires"], rows))
        console.log(l);
    }, { pretty: true });
  }));
}

// src/commands/agent.ts
import { hostname as hostname4 } from "node:os";

// src/agent-engine.ts
init_client();
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync as rmSync2, writeFileSync as writeFileSync4 } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join as join6 } from "node:path";
var LEAKED_CLAUDE_ENV_KEYS = [
  "CLAUDECODE",
  "CLAUDE_CODE_ENTRYPOINT",
  "CLAUDE_CODE_EXECPATH",
  "CLAUDE_CODE_ENABLE_SDK_FILE_CHECKPOINTING",
  "CLAUDE_AGENT_SDK_VERSION",
  "ANTHROPIC_API_KEY"
];
function claudeEnv(parent = process.env) {
  const env = {};
  for (const [k, v] of Object.entries(parent)) {
    if (!LEAKED_CLAUDE_ENV_KEYS.includes(k))
      env[k] = v;
  }
  return env;
}
var MCP_SERVER_NAME = "renaissshipflow";
function mcpToolNames(tools) {
  return tools.map((t) => `mcp__${MCP_SERVER_NAME}__${t.name}`).join(",");
}
function buildClaudeArgs(job, opts = {}) {
  const req = job.request;
  const args = ["-p"];
  const images = usableImages(req.images);
  if (job.kind === "tools") {
    args.push("--output-format", "json", "--no-session-persistence", "--tools", "");
    if (opts.mcpConfigPath)
      args.push("--mcp-config", opts.mcpConfigPath, "--allowedTools", mcpToolNames(req.tools ?? []));
    if (opts.strictMcp)
      args.push("--strict-mcp-config");
  } else if (images.length > 0) {
    args.push("--input-format", "stream-json", "--output-format", "stream-json", "--verbose", "--no-session-persistence", "--tools", "");
  } else {
    args.push("--output-format", "json", "--no-session-persistence", "--tools", "");
  }
  if (req.effort)
    args.push("--effort", req.effort);
  if (req.systemPrompt)
    args.push("--system-prompt", req.systemPrompt);
  if (job.kind === "tools" && req.maxTurns && req.maxTurns > 0)
    args.push("--max-turns", String(req.maxTurns));
  const model = opts.model ?? job.model;
  if (model)
    args.push("--model", model);
  return args;
}
function usableImages(images) {
  return (images ?? []).filter((i) => i.data && i.mediaType);
}
function streamJsonUserMessage(prompt, images) {
  const content = [];
  if (prompt)
    content.push({ type: "text", text: prompt });
  for (const img of images) {
    content.push({ type: "image", source: { type: "base64", media_type: img.mediaType, data: img.data } });
  }
  return JSON.stringify({ type: "user", message: { role: "user", content } }) + `
`;
}
function claudeStdin(job) {
  const images = job.kind === "tools" ? [] : usableImages(job.request.images);
  return images.length > 0 ? streamJsonUserMessage(job.request.userPrompt, images) : job.request.userPrompt;
}
function extractResultJson(stdout) {
  const isResult = (text2) => {
    try {
      return JSON.parse(text2).type === "result";
    } catch {
      return false;
    }
  };
  const whole = stdout.trim();
  if (whole.startsWith("{") && isResult(whole))
    return whole;
  let last = "";
  for (const raw of stdout.split(`
`)) {
    const line = raw.trim();
    if (line.startsWith("{") && isResult(line))
      last = line;
  }
  return last || whole;
}
function parseClaudeResult(stdout, stderr, exitCode, signal) {
  const text2 = extractResultJson(stdout);
  let parsed;
  try {
    parsed = JSON.parse(text2);
  } catch {
    parsed = undefined;
  }
  if (exitCode !== 0) {
    const detail = (stderr.trim() || stdout.trim() || "(no output)").slice(0, 2000);
    const how = signal ? `killed by ${signal}` : `exited ${exitCode}`;
    return { ok: false, error: `claude CLI ${how}: ${parsed?.result ?? detail}` };
  }
  if (!parsed || parsed.type !== "result") {
    return { ok: false, error: `claude CLI produced no result event: ${(stdout.trim() || stderr.trim()).slice(0, 500)}` };
  }
  if (parsed.is_error || parsed.subtype && parsed.subtype !== "success") {
    return { ok: false, error: `claude CLI reported ${parsed.subtype ?? "an error"}: ${(parsed.result ?? "").slice(0, 2000)}` };
  }
  let tokensIn = 0, tokensOut = 0, cacheCreation = 0, cacheRead = 0;
  const models = Object.keys(parsed.modelUsage ?? {}).sort();
  for (const m of models) {
    const u = parsed.modelUsage[m];
    tokensIn += u.inputTokens ?? 0;
    tokensOut += u.outputTokens ?? 0;
    cacheCreation += u.cacheCreationInputTokens ?? 0;
    cacheRead += u.cacheReadInputTokens ?? 0;
  }
  if (models.length === 0 && parsed.usage) {
    tokensIn = parsed.usage.input_tokens ?? 0;
    tokensOut = parsed.usage.output_tokens ?? 0;
  }
  return {
    ok: true,
    response: {
      content: parsed.result ?? "",
      tokensIn,
      tokensOut,
      cacheCreationTokens: cacheCreation,
      cacheReadTokens: cacheRead,
      costUsd: parsed.total_cost_usd ?? 0,
      model: models.join(",")
    }
  };
}
async function handleMcpRequest(tools, run, req, counter) {
  const id = req.id;
  switch (req.method) {
    case "initialize":
      return { jsonrpc: "2.0", id, result: { protocolVersion: "2024-11-05", capabilities: { tools: {} }, serverInfo: { name: MCP_SERVER_NAME, version: "1.0" } } };
    case "notifications/initialized":
      return { jsonrpc: "2.0", id, result: {} };
    case "tools/list":
      return { jsonrpc: "2.0", id, result: { tools: tools.map((t) => ({ name: t.name, description: t.description ?? "", inputSchema: t.inputSchema ?? { type: "object" } })) } };
    case "tools/call": {
      const name = req.params?.name;
      if (!name)
        return { jsonrpc: "2.0", id, error: { code: -32602, message: "invalid params: tool name missing" } };
      counter.calls++;
      const { output, isError } = await run(name, req.params?.arguments ?? {});
      return { jsonrpc: "2.0", id, result: { ...isError ? { isError: true } : {}, content: [{ type: "text", text: output }] } };
    }
    default:
      return { jsonrpc: "2.0", id, error: { code: -32601, message: `method not found: ${req.method ?? ""}` } };
  }
}
function newBridgeToken() {
  return randomBytes(24).toString("hex");
}
function startToolBridge(tools, run, token = newBridgeToken()) {
  const counter = { calls: 0 };
  const server = createServer((req, res) => {
    if (req.method !== "POST") {
      res.writeHead(405).end("method not allowed");
      return;
    }
    if (req.headers.authorization !== `Bearer ${token}`) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32001, message: "unauthorized: missing or wrong bridge token" } }));
      return;
    }
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      let parsed;
      try {
        parsed = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        res.writeHead(400, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32700, message: "parse error" } }));
        return;
      }
      handleMcpRequest(tools, run, parsed, counter).then((out) => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(out));
      }, (e) => {
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ jsonrpc: "2.0", id: parsed.id, error: { code: -32000, message: e instanceof Error ? e.message : String(e) } }));
      });
    });
  });
  return new Promise((resolve5, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      const port = typeof addr === "object" && addr ? addr.port : 0;
      resolve5({
        url: `http://127.0.0.1:${port}`,
        token,
        toolCalls: () => counter.calls,
        close: () => new Promise((done) => {
          server.closeAllConnections?.();
          server.close(() => done());
        })
      });
    });
  });
}
function writeMcpConfig(dir, url, token) {
  const path = join6(dir, "mcp-config.json");
  writeFileSync4(path, JSON.stringify({ mcpServers: { [MCP_SERVER_NAME]: { type: "http", url, headers: { Authorization: `Bearer ${token}` } } } }), { mode: 384 });
  return path;
}
function summarizeJob(job) {
  return {
    id: job.id,
    kind: job.kind,
    workflowType: job.workflowType,
    executionId: job.executionId,
    stage: job.stage,
    model: job.model,
    ...job.request.tools?.length ? { tools: job.request.tools.length } : {}
  };
}
function relayToolRunner(client, org, jobId, opts) {
  const wait = opts.wait ?? 20;
  const sleep = opts.sleep ?? ((ms) => new Promise((r) => setTimeout(r, ms)));
  return async (name, input) => {
    let state = await client.createAgentToolCall(org, jobId, { name, input }, wait);
    while (state.status !== "done") {
      if (Date.now() > opts.deadline)
        return { output: `tool ${name} timed out waiting for the server`, isError: true };
      if (wait === 0)
        await sleep(250);
      state = await client.getAgentToolCall(org, jobId, state.id, wait);
    }
    if (state.error)
      return { output: state.error, isError: true };
    return { output: state.output ?? "", isError: false };
  };
}
async function runAgentJob(job, client, org, opts) {
  const started = Date.now();
  const deadline = Math.min(started + opts.timeoutMs, new Date(job.expiresAt).getTime() || Infinity);
  let bridge;
  let scratch;
  let mcpConfigPath;
  try {
    if (job.kind === "tools") {
      const tools = job.request.tools ?? [];
      if (tools.length === 0)
        return { error: "tools job carried no tool definitions", toolCalls: 0, durationMs: Date.now() - started };
      bridge = await startToolBridge(tools, relayToolRunner(client, org, job.id, { deadline }));
      scratch = mkdtempSync(join6(tmpdir(), "shipflow-engine-"));
      mcpConfigPath = writeMcpConfig(scratch, bridge.url, bridge.token);
    }
    const args = buildClaudeArgs(job, { model: opts.model, mcpConfigPath, strictMcp: opts.strictMcp });
    const run = await spawnClaude(opts.claudeBin, args, claudeStdin(job), claudeEnv(opts.env ?? process.env), Math.max(1000, deadline - Date.now()));
    const parsed = parseClaudeResult(run.stdout, run.stderr, run.exitCode, run.signal);
    const toolCalls = bridge?.toolCalls() ?? 0;
    if (!parsed.ok)
      return { error: run.timedOut ? `local claude timed out after ${Math.round(opts.timeoutMs / 60000)} min` : parsed.error, toolCalls, durationMs: Date.now() - started };
    if (job.kind === "tools" && toolCalls === 0 && !job.request.toolsOptional) {
      return { error: "claude CLI completed without calling any MCP tools — the MCP bridge was not used (check the CLI's --mcp-config support)", toolCalls, durationMs: Date.now() - started };
    }
    return { response: { ...parsed.response, toolCalls }, toolCalls, durationMs: Date.now() - started };
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e), toolCalls: bridge?.toolCalls() ?? 0, durationMs: Date.now() - started };
  } finally {
    if (bridge)
      await bridge.close();
    if (scratch)
      rmSync2(scratch, { recursive: true, force: true });
  }
}
function spawnClaude(bin, args, stdin, env, timeoutMs) {
  return new Promise((resolve5, reject) => {
    const child = spawn(bin, args, { env, stdio: ["pipe", "pipe", "pipe"] });
    let stdout = "", stderr = "", timedOut = false;
    child.stdout.setEncoding("utf8").on("data", (d) => {
      stdout += d;
    });
    child.stderr.setEncoding("utf8").on("data", (d) => {
      stderr += d;
    });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGKILL");
    }, timeoutMs);
    child.once("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.once("close", (code, signal) => {
      clearTimeout(timer);
      resolve5({ stdout, stderr, exitCode: code, signal, timedOut });
    });
    child.stdin.on("error", () => {});
    child.stdin.end(stdin);
  });
}
function detectClaude(bin, env = claudeEnv()) {
  const probe = (flag) => new Promise((resolve5) => {
    const child = spawn(bin, [flag], { env, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.setEncoding("utf8").on("data", (d) => {
      out += d;
    });
    child.stderr.setEncoding("utf8").on("data", (d) => {
      out += d;
    });
    const timer = setTimeout(() => child.kill("SIGKILL"), 15000);
    child.once("error", (e) => {
      clearTimeout(timer);
      resolve5(`ERROR: ${e.message}`);
    });
    child.once("close", () => {
      clearTimeout(timer);
      resolve5(out);
    });
  });
  return Promise.all([probe("--version"), probe("--help")]).then(([version, help]) => {
    if (version.startsWith("ERROR:"))
      throw new Error(`cannot run ${bin}: ${version.slice(7)} — install Claude Code or pass --claude-bin`);
    return { version: version.trim().split(`
`)[0] ?? "", strictMcp: help.includes("--strict-mcp-config") };
  });
}
async function serveEngine(client, org, opts) {
  const lease = { agent: opts.agent, mode: "engine", ttlMinutes: opts.ttlMinutes };
  await client.takeOverTenant(org, lease);
  opts.onEvent({ type: "started", org, agent: opts.agent, claude: opts.claudeBin, model: opts.model, concurrency: opts.concurrency });
  let served = 0, failed = 0, claimed = 0;
  const state = { reason: "stopped" };
  const controller = new AbortController;
  const stopAll = (why) => {
    if (!controller.signal.aborted) {
      state.reason = why;
      controller.abort();
    }
  };
  opts.stop.addEventListener("abort", () => stopAll("stopped"), { once: true });
  if (opts.stop.aborted)
    stopAll("stopped");
  const pause = (ms) => new Promise((resolve5) => {
    if (controller.signal.aborted)
      return resolve5();
    let timer;
    const onAbort = () => {
      if (timer)
        clearTimeout(timer);
      resolve5();
    };
    controller.signal.addEventListener("abort", onAbort, { once: true });
    const finish = () => {
      controller.signal.removeEventListener("abort", onAbort);
      resolve5();
    };
    if (opts.sleep)
      opts.sleep(ms).then(finish);
    else
      timer = setTimeout(finish, ms);
  });
  const heartbeat = (async () => {
    const every = Math.max(15000, opts.ttlMinutes * 60000 * 0.4);
    while (!controller.signal.aborted) {
      await pause(every);
      if (controller.signal.aborted)
        return;
      try {
        const t = await client.takeOverTenant(org, lease);
        opts.onEvent({ type: "renewed", expiresAt: t.expiresAt });
      } catch (e) {
        if (e instanceof TakeoverConflictError) {
          opts.onEvent({ type: "lost", holder: e.holder });
          stopAll("lost");
          return;
        }
        opts.onEvent({ type: "warning", message: `lease renew failed: ${e instanceof Error ? e.message : String(e)}` });
      }
    }
  })();
  const worker = async () => {
    while (!controller.signal.aborted) {
      if (opts.maxJobs > 0 && claimed >= opts.maxJobs)
        return;
      let job;
      try {
        job = await client.nextAgentJob(org, { wait: opts.pollWait, agent: opts.agent });
      } catch (e) {
        if (e instanceof TakeoverConflictError) {
          opts.onEvent({ type: "lost", holder: e.holder });
          stopAll("lost");
          return;
        }
        opts.onEvent({ type: "warning", message: `poll failed: ${e instanceof Error ? e.message : String(e)}` });
        await pause(5000);
        continue;
      }
      if (!job) {
        opts.onEvent({ type: "idle" });
        await pause(opts.pollWait > 0 ? 0 : 250);
        continue;
      }
      if (controller.signal.aborted || opts.maxJobs > 0 && claimed >= opts.maxJobs) {
        await client.finishAgentJob(org, job.id, { error: "engine is shutting down" }).catch(() => {
          return;
        });
        return;
      }
      claimed++;
      const summary = summarizeJob(job);
      opts.onEvent({ type: "claimed", job: summary });
      const outcome = await runAgentJob(job, client, org, opts);
      try {
        await client.finishAgentJob(org, job.id, outcome.response ? { response: outcome.response } : { error: outcome.error ?? "unknown failure" });
      } catch (e) {
        opts.onEvent({ type: "warning", message: `could not post the result of job ${job.id}: ${e instanceof Error ? e.message : String(e)}` });
      }
      if (outcome.response)
        served++;
      else
        failed++;
      opts.onEvent({ type: "finished", job: summary, outcome: outcome.response ? { ...outcome, response: { ...outcome.response, content: `(${outcome.response.content.length} chars)` } } : outcome });
      if (opts.maxJobs > 0 && claimed >= opts.maxJobs)
        stopAll("max-jobs");
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, opts.concurrency) }, () => worker()));
  stopAll(state.reason);
  await heartbeat.catch(() => {
    return;
  });
  const reason = state.reason;
  if (reason !== "lost") {
    await client.releaseTakeover(org).catch((e) => {
      opts.onEvent({ type: "warning", message: `release failed (the lease lapses on its own in ${opts.ttlMinutes} min): ${e instanceof Error ? e.message : String(e)}` });
    });
  }
  opts.onEvent({ type: "stopped", served, failed, reason });
  return { served, failed, reason };
}

// src/commands/agent.ts
init_client();
init_helpers();
var ENGINE_TTL_MINUTES = 5;
var ENGINE_JOB_TIMEOUT_MINUTES = 15;
var TAKEOVER_HELD_EXIT_CODE = 3;
function describeTakeover(t, now = new Date) {
  const who = t.agent ? `@${t.actor} (${t.agent})` : `@${t.actor}`;
  const exp = new Date(t.expiresAt);
  const mins = Math.max(0, Math.round((exp.getTime() - now.getTime()) / 60000));
  const until = Number.isFinite(exp.getTime()) ? `until ${exp.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })} (${mins} min)` : "";
  return `${who} ${until}`.trim();
}
function describeMode(mode) {
  return mode === "engine" ? "local engine: this machine runs every model call of every workflow; the server keeps orchestrating and spends no AI credits for the tenant" : "local loop: the server hands this agent the issue triage, PR review and test-runner events (the loop does those itself); every other workflow keeps running server-side";
}
function formatEngineEvent(e, now = new Date) {
  const ts = now.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const jobName = (j) => `${j.workflowType ?? "call"}${j.stage ? `/${j.stage}` : ""} (${j.kind}, ${j.id.slice(-6)})`;
  switch (e.type) {
    case "started":
      return `[${ts}] Local engine ${e.agent} serving ${e.org}: ${e.claude}${e.model ? ` --model ${e.model}` : ""}, ${e.concurrency} job${e.concurrency === 1 ? "" : "s"} at a time. Every server workflow's model calls now run here. Ctrl-C releases the tenant.`;
    case "claimed":
      return `[${ts}] ▶ ${jobName(e.job)}`;
    case "finished": {
      const secs = (e.outcome.durationMs / 1000).toFixed(1);
      if (e.outcome.response) {
        const r = e.outcome.response;
        const tools = e.outcome.toolCalls ? ` · ${e.outcome.toolCalls} tool call${e.outcome.toolCalls === 1 ? "" : "s"}` : "";
        return `[${ts}] ✓ ${jobName(e.job)} in ${secs}s · ${r.tokensIn ?? 0} in / ${r.tokensOut ?? 0} out${tools}${r.model ? ` · ${r.model}` : ""}`;
      }
      return `[${ts}] ✗ ${jobName(e.job)} after ${secs}s: ${e.outcome.error ?? "unknown failure"}`;
    }
    case "idle":
      return;
    case "renewed":
      return;
    case "lost":
      return `[${ts}] Lost the tenant: now taken over by ${e.holder ? `@${e.holder.actor}${e.holder.agent ? ` (${e.holder.agent})` : ""}` : "another member"}. Stopping.`;
    case "warning":
      return `[${ts}] ! ${e.message}`;
    case "stopped":
      return `[${ts}] Stopped (${e.reason}): ${e.served} served, ${e.failed} failed. ${e.reason === "lost" ? "" : "Tenant released; the server processes its own model calls again."}`.trim();
  }
}
function registerAgentCommand(program2) {
  const agent = program2.command("agent").description("Local-agent takeover of the tenant (who processes its workflows: the server or your loop)");
  agent.command("takeover").description("Take the tenant over for this machine's local agent, or renew the lease (exit 3 when someone else holds it)").option("--agent <name>", "Agent label recorded on the lease (default: $SHIPFLOW_AGENT or hostname)").option("--mode <mode>", "What to take over: loop (the three loop events; default) or engine (every model call — prefer `agent serve`, which also runs them)").option("--ttl-minutes <n>", "Lease lifetime without a renew (default 30, max 60)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client } = loadJwtCtx(program2);
    const label = opts.agent ?? process.env.SHIPFLOW_AGENT ?? hostname4();
    const ttl = opts.ttlMinutes === undefined ? undefined : Number(opts.ttlMinutes);
    if (ttl !== undefined && (!Number.isInteger(ttl) || ttl <= 0)) {
      console.error(`--ttl-minutes must be a positive whole number of minutes, got ${JSON.stringify(opts.ttlMinutes)}`);
      process.exit(1);
    }
    if (opts.mode !== undefined && opts.mode !== "loop" && opts.mode !== "engine") {
      console.error(`--mode must be "loop" or "engine", got ${JSON.stringify(opts.mode)}`);
      process.exit(1);
    }
    const mode = opts.mode;
    try {
      const takeover = await client.takeOverTenant(creds.org, { agent: label, ttlMinutes: ttl, ...mode ? { mode } : {} });
      emit(opts, { org: creds.org, takeover }, () => {
        console.log(`Tenant ${creds.org} taken over by ${describeTakeover(takeover)} — ${describeMode(takeover.mode)}.`);
        console.log(takeover.mode === "engine" ? "Nothing runs until an engine drains the queue: start `renaiss-shipflow agent serve` on this machine (it holds and renews this lease itself)." : "Renew with the same command, release with `renaiss-shipflow agent release`.");
      }, { pretty: true });
    } catch (e) {
      if (e instanceof TakeoverConflictError) {
        emit(opts, { org: creds.org, error: "tenant taken over", holder: e.holder ?? null }, () => {
          console.error(`Tenant ${creds.org} is already taken over by ${e.holder ? describeTakeover(e.holder) : "another member's agent"}.`);
        }, { pretty: true });
        process.exit(TAKEOVER_HELD_EXIT_CODE);
      }
      throw e;
    }
  }));
  agent.command("release").description("Release this member's takeover so the server worker resumes processing").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client } = loadJwtCtx(program2);
    try {
      const released = await client.releaseTakeover(creds.org);
      emit(opts, { org: creds.org, released: released !== null, takeover: released }, () => {
        console.log(released ? `Released the takeover of ${creds.org} (${describeTakeover(released)}); the server worker resumes processing.` : `${creds.org} was not taken over; nothing to release.`);
      }, { pretty: true });
    } catch (e) {
      if (e instanceof TakeoverConflictError) {
        emit(opts, { org: creds.org, error: "tenant taken over by someone else", holder: e.holder ?? null }, () => {
          console.error(`${creds.org} is taken over by ${e.holder ? describeTakeover(e.holder) : "another member's agent"}; only they or an owner/admin can release it (it lapses on its own when their heartbeat stops).`);
        }, { pretty: true });
        process.exit(TAKEOVER_HELD_EXIT_CODE);
      }
      throw e;
    }
  }));
  agent.command("status").description("Who drives the tenant's workflows right now").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    const { creds, client } = loadJwtCtx(program2);
    const status = await client.getTakeover(creds.org);
    emit(opts, { org: creds.org, ...status }, () => {
      console.log(status.active && status.takeover ? `${creds.org}: taken over by local agent ${describeTakeover(status.takeover)} — ${describeMode(status.takeover.mode)}.` : `${creds.org}: processed server-side (no local-agent takeover).`);
      console.log(status.engineEnabled ? "Engine mode: enabled for this org (owners/admins may run `renaiss-shipflow agent serve`)." : "Engine mode: off for this org — an owner/admin turns it on in Settings (engine_takeover_enabled) before `agent serve` is allowed.");
    }, { pretty: true });
  }));
  agent.command("serve").description("Become the tenant's AI engine: hold it in engine mode and run every server workflow's model calls on this machine's Claude until Ctrl-C").option("--agent <name>", "Agent label recorded on the lease (default: $SHIPFLOW_AGENT or hostname)").option("--model <model>", "Run every job on this model instead of the one the server would have used").option("--claude-bin <path>", "Claude Code binary (default: $SHIPFLOW_CLAUDE_BIN or `claude` on PATH)").option("--concurrency <n>", `Jobs to run at once (default 1)`).option("--ttl-minutes <n>", `Lease lifetime without a renew (default ${ENGINE_TTL_MINUTES}; renewed automatically)`).option("--job-timeout-minutes <n>", `Kill a local run after this long (default ${ENGINE_JOB_TIMEOUT_MINUTES})`).option("--max-jobs <n>", "Stop after this many jobs (default: run until Ctrl-C)").option("--once", "Serve one job, then stop (same as --max-jobs 1)").option("--json", "One JSON line per event instead of the log").action(runAction(async (opts) => {
    const { creds, client } = loadJwtCtx(program2);
    const num2 = (flag, raw, fallback) => {
      if (raw === undefined)
        return fallback;
      const n = Number(raw);
      if (!Number.isInteger(n) || n <= 0) {
        console.error(`${flag} must be a positive whole number, got ${JSON.stringify(raw)}`);
        process.exit(1);
      }
      return n;
    };
    const agentLabel = opts.agent ?? process.env.SHIPFLOW_AGENT ?? hostname4();
    const claudeBin = opts.claudeBin ?? process.env.SHIPFLOW_CLAUDE_BIN ?? "claude";
    const concurrency = num2("--concurrency", opts.concurrency, 1);
    const ttlMinutes = num2("--ttl-minutes", opts.ttlMinutes, ENGINE_TTL_MINUTES);
    const timeoutMinutes = num2("--job-timeout-minutes", opts.jobTimeoutMinutes, ENGINE_JOB_TIMEOUT_MINUTES);
    const maxJobs = opts.once ? 1 : num2("--max-jobs", opts.maxJobs, 0);
    const claude = await detectClaude(claudeBin);
    const stop = new AbortController;
    const onSignal = () => {
      if (!stop.signal.aborted) {
        if (!opts.json)
          console.error("Stopping after the current poll/job; the tenant is released on exit (Ctrl-C again to abandon).");
        stop.abort();
      } else {
        process.exit(130);
      }
    };
    process.on("SIGINT", onSignal);
    process.on("SIGTERM", onSignal);
    const onEvent = (e) => {
      if (opts.json) {
        const { ...rest } = e;
        console.log(JSON.stringify({ at: new Date().toISOString(), ...rest }));
        return;
      }
      const line = formatEngineEvent(e);
      if (line)
        console.log(line);
    };
    try {
      const summary = await serveEngine(client, creds.org, {
        claudeBin,
        model: opts.model,
        strictMcp: claude.strictMcp,
        timeoutMs: timeoutMinutes * 60000,
        agent: agentLabel,
        ttlMinutes,
        concurrency,
        maxJobs,
        pollWait: 20,
        onEvent,
        stop: stop.signal
      });
      process.off("SIGINT", onSignal);
      process.off("SIGTERM", onSignal);
      if (summary.reason === "lost")
        process.exit(TAKEOVER_HELD_EXIT_CODE);
    } catch (e) {
      if (e instanceof TakeoverConflictError) {
        emit(opts, { org: creds.org, error: "tenant taken over", holder: e.holder ?? null }, () => {
          console.error(`Tenant ${creds.org} is already taken over by ${e.holder ? describeTakeover(e.holder) : "another member's agent"}; only they can release it.`);
        }, { pretty: true });
        process.exit(TAKEOVER_HELD_EXIT_CODE);
      }
      if (e instanceof ApiError && e.status === 403) {
        const reason = apiErrorMessage(e.body) ?? "engine mode is not allowed for you on this org";
        emit(opts, { org: creds.org, error: "engine mode refused", reason }, () => {
          console.error(`Engine mode refused for ${creds.org}: ${reason}`);
        }, { pretty: true });
        process.exit(1);
      }
      throw e;
    }
  }));
}
function apiErrorMessage(body) {
  try {
    const parsed = JSON.parse(body);
    if (typeof parsed.error === "string")
      return parsed.error;
    return parsed.error?.message;
  } catch {
    return;
  }
}

// src/commands/capability.ts
init_helpers();
var CAPABILITY_CLASSES = ["capability", "access", "secret", "policy"];
var CAPABILITY_STATUSES = ["open", "granted", "declined"];
function registerCapabilityCommand(program2) {
  const capability = program2.command("capability").description("Standing queue for capabilities/access/secrets/policy the agent can't grant itself");
  capability.command("request").description("File a capability request into the standing queue").requiredOption("--class <class>", `One of: ${CAPABILITY_CLASSES.join(" | ")}`).requiredOption("--title <title>", "Short summary of the ask").requiredOption("--why <why>", "Why the agent needs it (the blocker it unblocks)").option("--issue <number>", "Escalating issue number this ask came from").option("--repo <fullname>", "Repo the ask is scoped to (default: the active project's)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    if (!CAPABILITY_CLASSES.includes(opts.class)) {
      throw new Error(`invalid --class ${opts.class}; expected one of ${CAPABILITY_CLASSES.join(", ")}`);
    }
    const { creds, client, project } = await loadCtx(program2);
    const issueNumber = opts.issue ? parseInt(opts.issue, 10) : undefined;
    if (opts.issue && Number.isNaN(issueNumber))
      throw new Error(`invalid --issue ${opts.issue}`);
    const created = await client.createCapabilityRequest(creds.org, project.projectId, {
      class: opts.class,
      title: opts.title,
      why: opts.why,
      repo: opts.repo ?? project.repoFullName,
      issueNumber
    });
    emit(opts, created, () => {
      console.log(`Filed ${created.class} request ${created.id} (${created.status}): ${created.title}`);
    }, { pretty: true });
  }));
  capability.command("list").description("List capability requests in the standing queue (newest first)").option("--status <status>", `Filter by status: ${CAPABILITY_STATUSES.join(" | ")}`).option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    if (opts.status && !CAPABILITY_STATUSES.includes(opts.status)) {
      throw new Error(`invalid --status ${opts.status}; expected one of ${CAPABILITY_STATUSES.join(", ")}`);
    }
    const { creds, client, project } = await loadCtx(program2);
    const requests = await client.listCapabilityRequests(creds.org, project.projectId, opts.status);
    emit(opts, { capabilityRequests: requests }, () => {
      if (requests.length === 0) {
        console.log("No capability requests — the queue is clear.");
        return;
      }
      const rows = requests.map((c) => [
        c.id,
        c.class,
        c.status,
        c.issueNumber ? `#${c.issueNumber}` : "—",
        c.title
      ]);
      for (const l of renderTable(["ID", "Class", "Status", "Issue", "Title"], rows))
        console.log(l);
    }, { pretty: true });
  }));
}

// src/commands/test.ts
init_project();
init_sh();
init_helpers();
import { existsSync as existsSync5, readFileSync as readFileSync7 } from "node:fs";
import { join as join7 } from "node:path";
function registerTestCommand(program2) {
  program2.command("test").description("Run the project's local test command (auto-detected)").option("--json", "Emit a machine-readable summary line (runner + exit code); test output still streams").option("--yaml", "Output YAML").allowUnknownOption().action((opts) => {
    const root = getCwdRepoRoot();
    if (!root) {
      if (opts.json)
        console.log(JSON.stringify({ error: "Not in a git repo." }));
      else
        console.error("Not in a git repo.");
      process.exit(1);
    }
    const runner = detectRunner(root);
    if (!runner) {
      if (opts.json)
        console.log(JSON.stringify({ error: "Could not detect a test runner." }));
      else
        console.error("Could not detect a test runner. Run your test command manually.");
      process.exit(2);
    }
    const command = [runner.cmd, ...runner.args].join(" ");
    if (!opts.json && !opts.yaml)
      console.log(`> ${command}`);
    const code = runRunner(runner, root);
    emit(opts, { runner: command, source: runner.source, exitCode: code, passed: code === 0 }, () => {});
    process.exit(code);
  });
}
function runRunner(runner, root) {
  const r = _spawn(runner.cmd, runner.args, {
    stdio: "inherit",
    cwd: root,
    timeout: 15 * 60000,
    shell: process.platform === "win32"
  });
  if (r.error) {
    const detail = r.error.code === "ENOENT" ? `'${runner.cmd}' not found on PATH` : `'${runner.cmd}' failed to start: ${r.error.message}`;
    console.error(`error: ${detail} (detected from ${runner.source}). Install it or run your test command manually.`);
    return 127;
  }
  return r.status ?? 1;
}
function hasTestScript(root) {
  try {
    const pkg = JSON.parse(readFileSync7(join7(root, "package.json"), "utf8"));
    return typeof pkg?.scripts?.test === "string" && pkg.scripts.test.trim() !== "";
  } catch {
    return false;
  }
}
function detectRunner(root) {
  if (existsSync5(join7(root, "package.json"))) {
    const bunArgs = hasTestScript(root) ? ["run", "test"] : ["test"];
    if (existsSync5(join7(root, "bun.lockb")))
      return { cmd: "bun", args: bunArgs, source: "bun.lockb" };
    if (existsSync5(join7(root, "bun.lock")))
      return { cmd: "bun", args: bunArgs, source: "bun.lock" };
    if (existsSync5(join7(root, "pnpm-lock.yaml")))
      return { cmd: "pnpm", args: ["test"], source: "pnpm-lock.yaml" };
    if (existsSync5(join7(root, "yarn.lock")))
      return { cmd: "yarn", args: ["test"], source: "yarn.lock" };
    return { cmd: "npm", args: ["test"], source: "package.json" };
  }
  if (existsSync5(join7(root, "go.mod")))
    return { cmd: "go", args: ["test", "./..."], source: "go.mod" };
  if (existsSync5(join7(root, "Cargo.toml")))
    return { cmd: "cargo", args: ["test"], source: "Cargo.toml" };
  if (existsSync5(join7(root, "pyproject.toml")))
    return { cmd: "pytest", args: [], source: "pyproject.toml" };
  if (existsSync5(join7(root, "pytest.ini")))
    return { cmd: "pytest", args: [], source: "pytest.ini" };
  return null;
}

// src/commands/release.ts
init_prompts();
init_helpers();
import { execSync as execSync8 } from "node:child_process";
var RELEASE_PLATFORMS = new Set(["web", "ios", "android", "all"]);
function registerReleaseCommand(program2) {
  program2.command("release").description("Trigger a ShipFlow release (patch_notes + regression + optional store workflows)").option("--tag <tag>", "Release tag (e.g. v0.7.3)").option("--base-tag <tag>", "Previous tag (auto-detect if omitted)").option("--env <env>", "Target environment (staging|prod)").option("--platform <platform>", "web (default) | ios | android | all", "web").option("--wait", "Block and stream status until terminal").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction(async (opts) => {
    requireFlagWhenMachine(opts, "--tag", opts.tag);
    const { creds, client, project } = await loadCtx(program2);
    const tag = opts.tag ?? await promptText("Tag (e.g. v0.7.3): ");
    const baseTag = opts.baseTag ?? safeLatestTag();
    const platform = (opts.platform ?? "web").toLowerCase();
    if (!RELEASE_PLATFORMS.has(platform)) {
      throw new Error(`--platform must be web, ios, android, or all (got ${opts.platform})`);
    }
    const result = await client.triggerRelease(creds.org, project.projectId, {
      repo: project.repoFullName,
      tag,
      baseTag,
      env: opts.env,
      platform
    });
    emit(opts, result, () => {
      console.log(`Release queued: ${result.releaseRunId}`);
      console.log(`Platform: ${result.platform ?? platform}`);
      console.log(`Workflows: ${result.workflowRunIds.join(", ")}`);
      if (opts.wait) {
        console.log("(--wait not yet implemented; check the dashboard for status.)");
      }
    });
  }));
}
function safeLatestTag() {
  try {
    return execSync8("git describe --tags --abbrev=0", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return;
  }
}

// src/commands/profile.ts
init_config();
init_helpers();
function rows() {
  const active = activeProfile();
  return ["", ...listProfiles()].map((name) => {
    const creds = credentialsForProfile(name);
    return {
      profile: name,
      active: name === active,
      signedIn: !!creds?.jwt,
      org: creds?.org ?? "",
      tenantId: creds?.tenantId ?? ""
    };
  });
}
function registerProfilesCommand(program2) {
  const profiles = program2.command("profiles").description("List config profiles (isolated credentials per tenant)").option("--json", "Output JSON").option("--yaml", "Output YAML").action(runAction((opts) => {
    const active = activeProfile();
    const data = rows();
    const source2 = profileSource();
    const auto = autoSelection();
    const owner = cwdOriginOwner();
    const holder = owner ? selectStoreForOwner(listStores(), owner) : null;
    emit(opts, {
      active: active || null,
      source: source2,
      autoSelected: auto,
      cwdOwner: owner,
      cwdOwnerStore: holder ? holder.name : null,
      dir: configDir(),
      profiles: data
    }, () => {
      const how = source2 === "auto" && auto ? ` (auto: origin owner ${auto.owner})` : source2 === "flag" ? " (--profile)" : source2 === "env" ? " (SHIPFLOW_PROFILE)" : "";
      console.log(`Active profile: ${active || "(default)"}${how}`);
      console.log(`Config dir:     ${configDir()}`);
      if (owner && !holder) {
        console.log(`Repo owner:     ${owner} — no store holds this org; sign in with: renaiss-shipflow login --org ${owner}`);
      }
      console.log("");
      const tableRows = data.map((r) => [
        `${r.active ? "*" : " "} ${r.profile || "(default)"}`,
        r.signedIn ? "yes" : "no",
        r.org || "—",
        r.tenantId || "—"
      ]);
      for (const l of renderTable(["Profile", "Signed in", "Org", "Tenant"], tableRows))
        console.log(l);
      console.log("");
      console.log("Each org keeps its own store; commands pick the store from the repo's origin owner.");
      console.log("  add an org:        renaiss-shipflow login --org <org>     (every tenant at once: login --all)");
      console.log("  force one store:   --profile <name> / SHIPFLOW_PROFILE=<name>; disable auto-selection: SHIPFLOW_PROFILE_AUTO=off");
    }, { pretty: true });
  }));
  profiles.command("dir").description("Print the active config directory (honors --profile / SHIPFLOW_PROFILE / SHIPFLOW_CONFIG_DIR)").action(runAction(() => {
    console.log(configDir());
  }));
}

// src/index.ts
var pkg = createRequire3(import.meta.url)("../package.json");
var program2 = new Command;
program2.name("renaiss-shipflow").description("CLI for RenaissShipFlow - AI-powered project management automation").version(pkg.version).option("--api-url <url>", "RenaissShipFlow API base URL").option("--org <org>", "Organization slug", "default").option("--profile <name>", "Config profile — isolated credentials per tenant (also SHIPFLOW_PROFILE)");
program2.hook("preAction", () => {
  applyProfileSelection(program2.opts().profile);
});
installJsonUsageOverride(program2);
registerAuthCommands(program2);
registerRepoCommands(program2);
registerWorkflowCommands(program2);
registerActivityCommand(program2);
registerDeadLettersCommand(program2);
registerChannelCommands(program2);
registerStatsCommand(program2);
registerTriggerCommand(program2);
registerLoginCommand(program2);
registerGitIdentityCommand(program2);
registerInitCommand(program2);
registerStatusCommand(program2);
registerVersionCommand(program2, pkg.version);
registerIssuesCommand(program2);
registerIssueCommand(program2);
registerIntakeCommand(program2);
registerInboxCommand(program2);
registerLoopCommand(program2);
registerFeaturesCommand(program2);
registerPrioritiesCommand(program2);
registerConfigCommand(program2);
registerClaimsCommand(program2);
registerAgentCommand(program2);
registerCapabilityCommand(program2);
registerPRCommand(program2);
registerTestCommand(program2);
registerRegressionCommand(program2);
registerReleaseCommand(program2);
registerProfilesCommand(program2);
program2.parse();
