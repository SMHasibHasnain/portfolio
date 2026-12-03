using System.Net;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Html;

namespace Site;

/// <summary>
/// A tiny inline markup for short text in data/*.yml: **bold** and ==highlight==.
/// The rest of the text is HTML-encoded, so a stray &lt; or &amp; stays plain text.
/// </summary>
public static partial class Inline
{
    [GeneratedRegex(@"==(.+?)==")]
    private static partial Regex Highlight();

    [GeneratedRegex(@"\*\*(.+?)\*\*")]
    private static partial Regex Bold();

    public static HtmlString Render(string? text)
    {
        string html = WebUtility.HtmlEncode(text ?? "");
        html = Highlight().Replace(html, "<mark>$1</mark>");
        html = Bold().Replace(html, "<strong>$1</strong>");
        return new HtmlString(html);
    }
}
