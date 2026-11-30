using System.Globalization;
using YamlDotNet.Serialization;

namespace Site;

/// <summary>
/// Every piece of interface text, in data/strings/&lt;lang&gt;.yml (en.yml and bn.yml), plus the
/// per-language formats: digits, month names, dates, reading speed. The site is English-first;
/// a page switches to Bangla when its InLanguage is "bn".
///
/// The files are read once per build (and again on every rebuild in preview mode). The build stops
/// when a key is in one language's file but not the other's, or when a template asks for a key
/// that no file has, so no text can go missing quietly.
/// </summary>
public static class Lang
{
    /// <summary>The languages the site is written in. The first one is the default.</summary>
    public static readonly IReadOnlyList<string> Languages = new[] { "en", "bn" };

    private static readonly IDeserializer Yaml = new DeserializerBuilder().Build();
    private static readonly object Gate = new();
    private static Dictionary<string, Dictionary<string, string>>? _strings;

    private static string Folder => Path.Combine(SiteData.DataDirectory, "strings");

    /// <summary>Forget the loaded files; the next lookup reads them again. Called before every build.</summary>
    public static void Reload()
    {
        lock (Gate)
        {
            _strings = null;
        }
    }

    /// <summary>Reads and checks the files now, so a mistake stops the build before any page renders.</summary>
    public static void Check() => _ = Strings;

    private static Dictionary<string, Dictionary<string, string>> Strings
    {
        get
        {
            lock (Gate)
            {
                return _strings ??= Load();
            }
        }
    }

    private static Dictionary<string, Dictionary<string, string>> Load()
    {
        var all = new Dictionary<string, Dictionary<string, string>>();
        foreach (string lang in Languages)
        {
            string path = Path.Combine(Folder, lang + ".yml");
            if (!File.Exists(path))
            {
                throw new InvalidOperationException($"data/strings/{lang}.yml is missing. Every language needs its own file of interface text.");
            }
            all[lang] = Yaml.Deserialize<Dictionary<string, string>>(File.ReadAllText(path)) ?? new();
        }

        // Every language must have every key, so a page never falls back to the wrong language.
        var problems = new List<string>();
        var keys = all.Values.SelectMany(d => d.Keys).ToHashSet();
        foreach (var (lang, strings) in all)
        {
            var missing = keys.Where(k => !strings.ContainsKey(k)).OrderBy(k => k, StringComparer.Ordinal).ToList();
            if (missing.Count > 0)
            {
                problems.Add($"data/strings/{lang}.yml is missing: {string.Join(", ", missing)}");
            }
            if (strings.TryGetValue("digits", out var d) && d.Length != 10)
            {
                problems.Add($"data/strings/{lang}.yml: \"digits\" must be the ten digits 0 to 9, in order.");
            }
        }
        if (problems.Count > 0)
        {
            throw new InvalidOperationException("Interface text is out of step:\n  " + string.Join("\n  ", problems));
        }

        return all;
    }

    private static Dictionary<string, string> For(string lang) =>
        Strings.TryGetValue(lang, out var s) ? s : Strings[Languages[0]];

    /// <summary>True when the strings files have this key.</summary>
    public static bool Has(string key, string lang) => For(lang).ContainsKey(key);

    /// <summary>The text for a key, in a language. Stops the build if no file has the key.</summary>
    public static string T(string key, string lang) =>
        For(lang).TryGetValue(key, out var s)
            ? s
            : throw new KeyNotFoundException($"Interface text \"{key}\" is not in data/strings/{lang}.yml. Add it to every file in data/strings/.");

    /// <summary>
    /// The text for a key with its {placeholders} filled in: T("door.projects", lang, ("n", 3)).
    /// Whole numbers are written in the language's digits; strings go in as they are.
    /// </summary>
    public static string T(string key, string lang, params (string Name, object? Value)[] values) =>
        Fill(T(key, lang), lang, values);

    /// <summary>
    /// A count: "key.one" when n is 1 and that key exists, otherwise "key"; {n} becomes the number.
    /// </summary>
    public static string N(string key, int n, string lang, params (string Name, object? Value)[] values) =>
        Fill(T(n == 1 && Has(key + ".one", lang) ? key + ".one" : key, lang), lang, values.Prepend(("n", n)).ToArray());

    private static readonly System.Text.RegularExpressions.Regex Placeholder = new(@"\{(\w+)\}");

    // One pass, so a value that itself contains "{site}" (a post title, say) is left as it is.
    private static string Fill(string text, string lang, (string Name, object? Value)[] values) =>
        Placeholder.Replace(text, m =>
        {
            foreach (var (name, value) in values)
            {
                if (name == m.Groups[1].Value)
                {
                    return value is int i ? Digits(i, lang) : value?.ToString() ?? "";
                }
            }
            return m.Value;
        });

    private static readonly System.Text.Json.JsonSerializerOptions ScriptJson = new()
    {
        // Bangla stays readable; &lt; &gt; &amp; and quotes are still escaped, so it is safe inside &lt;script&gt;.
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.Create(System.Text.Unicode.UnicodeRanges.All),
    };

    /// <summary>
    /// The "js.*" text (without the prefix) and the digits, as JSON for site.js. The layout puts it
    /// in &lt;script type="application/json" id="ui-text"&gt;.
    /// </summary>
    public static string ScriptText(string lang)
    {
        var text = For(lang).Where(kv => kv.Key.StartsWith("js.", StringComparison.Ordinal))
            .ToDictionary(kv => kv.Key[3..], kv => kv.Value);
        text["digits"] = T("digits", lang);
        return System.Text.Json.JsonSerializer.Serialize(text, ScriptJson);
    }

    /// <summary>
    /// The "css.*" text as CSS custom properties (css.note becomes --t-note), for labels that the
    /// stylesheets draw with content: var(--t-note). The layout puts it in a &lt;style&gt; in the head.
    /// </summary>
    public static string StyleText(string lang)
    {
        static string Css(string s)
        {
            var sb = new System.Text.StringBuilder("\"");
            foreach (char c in s)
            {
                sb.Append(c switch
                {
                    '\\' => "\\\\",
                    '"' => "\\\"",
                    '<' => "\\3c ",
                    '\n' => "\\a ",
                    _ => c.ToString(),
                });
            }
            return sb.Append('"').ToString();
        }

        var vars = For(lang).Where(kv => kv.Key.StartsWith("css.", StringComparison.Ordinal))
            .Select(kv => $"--t-{kv.Key[4..]}:{Css(kv.Value)}");
        return ":root{" + string.Join(";", vars) + "}";
    }

    /// <summary>"2026" in the language's own digits (data/strings/*.yml, "digits").</summary>
    public static string Digits(string value, string lang)
    {
        string digits = T("digits", lang);
        if (digits == "0123456789")
        {
            return value;
        }

        return string.Create(value.Length, (value, digits), (span, s) =>
        {
            for (int i = 0; i < s.value.Length; i++)
            {
                char c = s.value[i];
                span[i] = c is >= '0' and <= '9' ? s.digits[c - '0'] : c;
            }
        });
    }

    public static string Digits(int value, string lang) => Digits(value.ToString(CultureInfo.InvariantCulture), lang);

    private static string Month(DateTime date, string lang) => T("month." + date.Month, lang);

    /// <summary>"November 2026" or "নভেম্বর ২০২৬". Most of the site needs no more than this.</summary>
    public static string Date(DateTime date, string lang) =>
        T("date.monthYear", lang, ("month", Month(date, lang)), ("year", date.Year));

    /// <summary>"29 November 2026" or "২৯ নভেম্বর ২০২৬", only on a post's own page.</summary>
    public static string FullDate(DateTime date, string lang) =>
        T("date.full", lang, ("day", date.Day), ("month", Month(date, lang)), ("year", date.Year));

    /// <summary>"Nov" or "নভেম্বর", for lists already grouped by year.</summary>
    public static string ShortDate(DateTime date, string lang) => T("month.short." + date.Month, lang);

    public static string Iso(DateTime date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    /// <summary>Open Graph locale for a language code ("en_US", "bn_BD").</summary>
    public static string OgLocale(string lang) => T("locale", lang);

    /// <summary>How many words a reader gets through in a minute, for the "8 min read" line.</summary>
    public static int WordsPerMinute(string lang) =>
        int.TryParse(T("wordsPerMinute", lang), NumberStyles.Integer, CultureInfo.InvariantCulture, out int wpm) && wpm > 0
            ? wpm
            : throw new InvalidOperationException($"data/strings/{lang}.yml: wordsPerMinute must be a whole number above 0.");
}
