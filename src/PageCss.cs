using System.Text;
using System.Text.RegularExpressions;

namespace Site;

/// <summary>
/// After a build, each page in output/ links its own stylesheet, cut down from /css/site.css to the
/// rules it can use: /css/p/&lt;hash&gt;.css, named by its content, so pages that need the same
/// rules (the English and Bangla home pages, say) share one file and the browser caches it.
///
/// A rule is left out only when none of its selectors can match: each names a class or id that is
/// neither in the page's HTML nor among the words of a script that could add it (site.js and the
/// page's own inline scripts). Rules keep their order, so the cascade is the same as with the whole
/// file. Anything uncertain stays: :not(), :is(), :where() and :has() are not looked into, and
/// @keyframes and other at-rules are kept whole.
///
/// The offline pages keep the whole /css/site.css, which the service worker saves on install (it
/// can't know these names ahead of time). Files in css/p that no page links any more are removed,
/// so preview (which re-renders only changed pages, and is re-cut here each time) doesn't pile up.
/// (Inlining the cut stylesheet in each page was tried: it made the parser's first task long
/// enough to cost far more than the request it saved.)
/// </summary>
public static partial class PageCss
{
    [GeneratedRegex(@"<link rel=""stylesheet"" href=""/css/(?:site\.css(?:\?v=[0-9a-f]+)?|p/[0-9a-f]+\.css)""(?: data-site-css)?>", RegexOptions.Singleline)]
    private static partial Regex Slot();

    [GeneratedRegex(@"\b(?:class|id)\s*=\s*(?:""([^""]*)""|'([^']*)')", RegexOptions.IgnoreCase)]
    private static partial Regex ClassOrId();

    [GeneratedRegex(@"<script\b[^>]*>(.*?)</script>", RegexOptions.Singleline | RegexOptions.IgnoreCase)]
    private static partial Regex Script();

    [GeneratedRegex(@"-?[_a-zA-Z][\w-]*")]
    private static partial Regex Word();

    [GeneratedRegex(@"([.#])(-?[_a-zA-Z][\w-]*)")]
    private static partial Regex ClassOrIdToken();

    private static readonly string[] Opaque = { ":not(", ":is(", ":where(", ":has(", ":matches(" };
    private static readonly string[] GroupingAtRules = { "@media", "@supports", "@container", "@layer" };

    public static void Run(string outputDir)
    {
        string cssPath = Path.Combine(outputDir, "css", "site.css");
        if (!File.Exists(cssPath)) return;
        List<Node> rules = Parse(File.ReadAllText(cssPath));

        var scriptWords = new HashSet<string>(StringComparer.Ordinal);
        string jsPath = Path.Combine(outputDir, "js", "site.js");
        if (File.Exists(jsPath)) AddScriptWords(File.ReadAllText(jsPath), scriptWords);

        string dir = Path.Combine(outputDir, "css", "p");
        Directory.CreateDirectory(dir);
        var linked = new HashSet<string>(StringComparer.Ordinal);
        foreach (string page in Directory.EnumerateFiles(outputDir, "*.html", SearchOption.AllDirectories))
        {
            if (Path.GetFileName(page) == "offline.html") continue;
            string html = File.ReadAllText(page);
            if (!Slot().IsMatch(html)) continue;

            var names = new HashSet<string>(scriptWords, StringComparer.Ordinal);
            foreach (Match m in ClassOrId().Matches(html))
            {
                foreach (Match w in Word().Matches(m.Groups[1].Success ? m.Groups[1].Value : m.Groups[2].Value)) names.Add(w.Value);
            }
            foreach (Match s in Script().Matches(html)) AddScriptWords(s.Groups[1].Value, names);

            var css = new StringBuilder();
            Emit(rules, names, css);
            string text = css.ToString();
            string hash = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(Encoding.UTF8.GetBytes(text)))[..10].ToLowerInvariant();
            string file = Path.Combine(dir, hash + ".css");
            linked.Add(file);
            if (!File.Exists(file)) File.WriteAllText(file, text);
            string style = $"<link rel=\"stylesheet\" href=\"/css/p/{hash}.css\" data-site-css>";
            bool first = true;
            string result = Slot().Replace(html, _ =>
            {
                if (!first) return "";
                first = false;
                return style;
            });
            if (result != html) File.WriteAllText(page, result);
        }

        foreach (string stale in Directory.EnumerateFiles(dir, "*.css").Where(f => !linked.Contains(f)))
        {
            File.Delete(stale);
        }
    }

    /// <summary>
    /// Every word in a script counts as a class it might add. Only string literals would do, but
    /// telling them apart from comments and regexes takes a real parser (an apostrophe in a comment
    /// throws a simple one off), and an extra word only keeps a rule that wasn't needed.
    /// </summary>
    private static void AddScriptWords(string script, HashSet<string> into)
    {
        foreach (Match w in Word().Matches(script)) into.Add(w.Value);
    }

    private sealed record Node(string Prelude, string? Body, List<Node>? Children);

    /// <summary>Top-level statements: style rules and at-rules, with @media and the like opened up.</summary>
    private static List<Node> Parse(string css)
    {
        var nodes = new List<Node>();
        int i = 0;
        while (i < css.Length)
        {
            while (i < css.Length && char.IsWhiteSpace(css[i])) i++;
            if (i >= css.Length) break;
            int start = i;
            // the prelude runs to the first { or ; outside strings, parens and brackets
            int depth = 0;
            while (i < css.Length)
            {
                char c = css[i];
                if (c is '"' or '\'') { i = SkipString(css, i); continue; }
                if (c is '(' or '[') depth++;
                else if (c is ')' or ']') depth--;
                else if (depth == 0 && c is '{' or ';') break;
                i++;
            }
            string prelude = css[start..i].Trim();
            if (i >= css.Length) { nodes.Add(new Node(prelude, null, null)); break; }
            if (css[i] == ';') { nodes.Add(new Node(prelude + ";", null, null)); i++; continue; }

            int open = i, level = 0;
            for (; i < css.Length; i++)
            {
                char c = css[i];
                if (c is '"' or '\'') { i = SkipString(css, i) - 1; continue; }
                if (c == '{') level++;
                else if (c == '}' && --level == 0) break;
            }
            string body = css[(open + 1)..Math.Min(i, css.Length)];
            i++;
            bool grouping = GroupingAtRules.Any(a => prelude.StartsWith(a, StringComparison.OrdinalIgnoreCase));
            nodes.Add(grouping ? new Node(prelude, null, Parse(body)) : new Node(prelude, body, null));
        }
        return nodes;
    }

    private static int SkipString(string s, int i)
    {
        char quote = s[i];
        for (i++; i < s.Length && s[i] != quote; i++)
        {
            if (s[i] == '\\') i++;
        }
        return i + 1;
    }

    private static void Emit(List<Node> nodes, HashSet<string> names, StringBuilder css)
    {
        foreach (Node n in nodes)
        {
            if (n.Children != null)
            {
                var inner = new StringBuilder();
                Emit(n.Children, names, inner);
                if (inner.Length > 0) css.Append(n.Prelude).Append('{').Append(inner).Append('}');
            }
            else if (n.Body == null)
            {
                css.Append(n.Prelude);
            }
            else if (n.Prelude.StartsWith('@') || SplitSelectors(n.Prelude).Any(s => CanMatch(s, names)))
            {
                css.Append(n.Prelude).Append('{').Append(n.Body).Append('}');
            }
        }
    }

    private static IEnumerable<string> SplitSelectors(string list)
    {
        int depth = 0, start = 0;
        for (int i = 0; i < list.Length; i++)
        {
            char c = list[i];
            if (c is '"' or '\'') { i = SkipString(list, i) - 1; continue; }
            if (c is '(' or '[') depth++;
            else if (c is ')' or ']') depth--;
            else if (c == ',' && depth == 0) { yield return list[start..i]; start = i + 1; }
        }
        yield return list[start..];
    }

    /// <summary>False only when the selector names a class or id the page can't have.</summary>
    private static bool CanMatch(string selector, HashSet<string> names)
    {
        var plain = new StringBuilder(selector.Length);
        for (int i = 0; i < selector.Length; i++)
        {
            char c = selector[i];
            if (c is '"' or '\'') { i = SkipString(selector, i) - 1; continue; }
            if (c == '[') { i = Close(selector, i, '[', ']'); continue; }
            string? opaque = c == ':' ? Opaque.FirstOrDefault(o => string.CompareOrdinal(selector, i, o, 0, o.Length) == 0) : null;
            if (opaque != null) { i = Close(selector, i + opaque.Length - 1, '(', ')'); continue; }
            plain.Append(c);
        }
        foreach (Match m in ClassOrIdToken().Matches(plain.ToString()))
        {
            if (!names.Contains(m.Groups[2].Value)) return false;
        }
        return true;
    }

    /// <summary>The index of the bracket that closes the one at <paramref name="at"/>.</summary>
    private static int Close(string s, int at, char open, char close)
    {
        int depth = 0;
        for (int i = at; i < s.Length; i++)
        {
            if (s[i] is '"' or '\'') { i = SkipString(s, i) - 1; continue; }
            if (s[i] == open) depth++;
            else if (s[i] == close && --depth == 0) return i;
        }
        return s.Length;
    }
}
