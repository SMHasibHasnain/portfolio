using System.Text;

namespace Site;

/// <summary>
/// A small, safe CSS minifier for the stylesheets the build writes: drops comments, collapses
/// whitespace, and removes the spaces around { } ; and , that nothing needs. Quoted strings
/// (content: "...", url("..."), font names) are copied as they are.
/// </summary>
public static class CssMinify
{
    public static string Minify(string css)
    {
        var sb = new StringBuilder(css.Length);
        bool space = false;
        for (int i = 0; i < css.Length; i++)
        {
            char c = css[i];
            if (c == '/' && i + 1 < css.Length && css[i + 1] == '*')
            {
                int end = css.IndexOf("*/", i + 2, StringComparison.Ordinal);
                i = end < 0 ? css.Length : end + 1;
                space = true;
                continue;
            }
            if (char.IsWhiteSpace(c))
            {
                space = true;
                continue;
            }
            if (c is '{' or '}' or ';' or ',')
            {
                // no space before these, and none after (the flag is cleared below)
                if (c == '}' && sb.Length > 0 && sb[^1] == ';') sb.Length--;
                sb.Append(c);
                space = false;
                continue;
            }
            if (space && sb.Length > 0 && sb[^1] is not ('{' or '}' or ';' or ',')) sb.Append(' ');
            space = false;
            if (c is '"' or '\'')
            {
                int start = i;
                for (i++; i < css.Length && css[i] != c; i++)
                {
                    if (css[i] == '\\') i++;
                }
                sb.Append(css, start, Math.Min(i, css.Length - 1) - start + 1);
                continue;
            }
            sb.Append(c);
        }
        return sb.ToString().Trim();
    }
}
