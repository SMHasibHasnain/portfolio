using System.Globalization;

namespace Site;

/// <summary>
/// The few interface strings that change on Bangla pages, plus Bangla dates and digits.
/// The site is English-first; a page switches to Bangla when its InLanguage is "bn".
/// </summary>
public static class Lang
{
    private static readonly string[] BnMonths =
    {
        "জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন",
        "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর",
    };

    private static readonly Dictionary<string, (string En, string Bn)> Strings = new()
    {
        ["writing"] = ("Writing", "লেখা"),
        ["work"] = ("Work", "কাজ"),
        ["about"] = ("About", "পরিচয়"),
        ["min"] = ("min read", "মিনিটে পড়া"),
        ["updated"] = ("Updated", "হালনাগাদ"),
        ["contents"] = ("On this page", "এই লেখায়"),
        ["series"] = ("Part of a series", "একটা সিরিজের অংশ"),
        ["part"] = ("Part", "পর্ব"),
        ["related"] = ("Read next", "এরপর পড়ুন"),
        ["back"] = ("All writing", "সব লেখা"),
        ["translatedFrom"] = ("Translated from the Bangla original", "ইংরেজি মূল লেখা থেকে অনুবাদ"),
        ["readOriginal"] = ("Read the original", "মূল লেখাটা পড়ুন"),
        ["alsoIn"] = ("Also in", "আরও পড়া যাবে"),
        ["readIn.bn"] = ("Read in Bangla", "বাংলায় পড়ুন"),
        ["readIn.en"] = ("Read in English", "ইংরেজিতে পড়ুন"),
        ["tech"] = ("tech", "টেক"),
        ["life"] = ("life", "জীবন"),
        ["skip"] = ("Skip to content", "মূল লেখায় যান"),
        ["theme"] = ("Switch theme", "থিম বদলান"),
        ["subscribe"] = ("Subscribe by RSS", "RSS দিয়ে সাবস্ক্রাইব করুন"),
        ["endmark"] = ("Thanks for reading.", "পড়ার জন্য ধন্যবাদ।"),
        ["sec.tech"] = ("Tech", "টেক"),
        ["sec.life"] = ("Life", "জীবন"),
        ["latest.tech"] = ("Latest in tech", "সাম্প্রতিক টেক লেখা"),
        ["latest.life"] = ("From life", "জীবন থেকে"),
        ["all.tech"] = ("All tech", "সব টেক লেখা"),
        ["all.life"] = ("All life", "সব জীবনের লেখা"),
        ["topics"] = ("Topics", "বিষয়"),
        ["everything"] = ("Everything", "সব"),
        ["home"] = ("Home", "হোম"),
        // home
        ["hello.hey"] = ("Hey, I'm", "আমি"),
        ["hello.lede"] = ("I build <mark>backends in C# and .NET</mark> and test them against a real database. This is my notebook: what I'm building, what I'm learning, and the life around the code.", "C# আর .NET দিয়ে <mark>ব্যাকএন্ড বানাই</mark>, আর আসল ডেটাবেসের সাথে টেস্ট করি। এটা আমার খাতা: কী বানাচ্ছি, কী শিখছি, আর কোডের বাইরের জীবন।"),
        ["hello.study"] = ("Software Engineering, final semester at DIU", "DIU-তে সফটওয়্যার ইঞ্জিনিয়ারিং, শেষ সেমিস্টার"),
        ["hello.open"] = ("open to backend roles", "ব্যাকএন্ড কাজের জন্য প্রস্তুত"),
        ["hello.me"] = ("that's me", "এই যে আমি"),
        ["door.hire"] = ("hiring?", "নিয়োগ দিচ্ছেন?"),
        ["door.hire.title"] = ("See the work", "কাজ দেখুন"),
        ["door.stamp"] = ("available", "প্রস্তুত"),
        ["door.on"] = ("on", "·"),
        ["door.projects"] = ("projects with case studies", "টা প্রজেক্ট, কেস স্টাডিসহ"),
        ["door.cv"] = ("CV (PDF)", "সিভি (PDF)"),
        ["door.read"] = ("reading?", "পড়তে এসেছেন?"),
        ["door.read.title"] = ("Open the notebook", "খাতাটা খুলুন"),
        ["door.read.text"] = ("Articles on .NET and testing, and essays about life.", ".NET আর টেস্টিং নিয়ে লেখা, আর জীবন নিয়ে প্রবন্ধ।"),
        ["door.latest"] = ("latest", "সর্বশেষ"),
        ["door.soon"] = ("the first pages are on their way", "প্রথম পাতাগুলো লেখা হচ্ছে"),
        ["count.tech"] = ("tech articles", "টা টেক লেখা"),
        ["count.life"] = ("essays", "টা প্রবন্ধ"),
        ["other.strip"] = ("বাংলায় পড়ুন", "Read in English"),
        ["other.latest"] = ("সর্বশেষ:", "Latest:"),
        ["other.count"] = ("টি বাংলা লেখা", " posts in English"),
        ["series.hand"] = ("one thing, in parts", "এক গল্প, কয়েক পর্বে"),
        ["series.title"] = ("Series", "সিরিজ"),
        ["series.all"] = ("All series", "সব সিরিজ"),
        ["series.parts"] = ("parts", "পর্ব"),
        ["series.empty"] = ("Longer stories told in parts will show up here.", "কয়েক পর্বের লম্বা লেখা এখানে আসবে।"),
        ["now"] = ("now", "এখন"),
        ["now.updated"] = ("updated", "হালনাগাদ"),
        ["work.hand"] = ("built and tested", "বানানো আর টেস্ট করা"),
        ["work.selected"] = ("Selected work", "বাছাই করা কাজ"),
        ["work.all"] = ("Everything for recruiters", "রিক্রুটারদের জন্য সব"),
        ["case"] = ("Case study", "কেস স্টাডি"),
        ["case.en"] = ("Case study", "কেস স্টাডি (ইংরেজিতে)"),
        // work page
        ["w.hand"] = ("for recruiters, the short version", "রিক্রুটারদের জন্য, সংক্ষেপে"),
        ["w.avail"] = ("Available now, based in", "এখনই কাজ শুরু করতে পারি, থাকি"),
        ["w.cv"] = ("Download CV (PDF)", "সিভি ডাউনলোড (PDF)"),
        ["w.proof"] = ("the proof", "প্রমাণ"),
        ["w.projects"] = ("Projects", "প্রজেক্ট"),
        ["w.practice"] = ("Practice and learning", "প্র্যাকটিস আর শেখা"),
        ["w.github"] = ("Everything else on GitHub", "বাকি সব GitHub-এ"),
        ["w.toolbox"] = ("the toolbox", "যন্ত্রপাতি"),
        ["w.skills"] = ("Skills", "স্কিল"),
        ["w.also"] = ("and also", "আরও"),
        ["w.beyond"] = ("Beyond the code", "কোডের বাইরে"),
        ["w.how"] = ("How I work", "যেভাবে কাজ করি"),
        ["w.hello"] = ("say hello", "কথা বলুন"),
        ["w.contact"] = ("Contact", "যোগাযোগ"),
        ["w.machines"] = ("for machines", "মেশিনের জন্য"),
        ["w.api"] = ("Or ask the API", "অথবা API-কে জিজ্ঞেস করুন"),
        ["w.api.text"] = ("This file is generated from the same data as this page, by a small C# pipeline in the site's build. There is one for my writing too:", "এই ফাইলটা এই পাতার একই ডেটা থেকে, সাইট বিল্ডের একটা ছোট C# পাইপলাইন দিয়ে তৈরি। আমার লেখাগুলোর জন্যও একটা আছে:"),
        ["all"] = ("All", "সব"),
        // footer
        ["f.thanks"] = ("thanks for stopping by.", "আসার জন্য ধন্যবাদ।"),
        ["f.about"] = ("Backend developer in Dhaka. I write here about building backends, testing them properly, and the life around the code.", "ঢাকার ব্যাকএন্ড ডেভেলপার। এখানে লিখি ব্যাকএন্ড বানানো, ঠিকভাবে টেস্ট করা, আর কোডের বাইরের জীবন নিয়ে।"),
        ["f.writing"] = ("Writing", "লেখা"),
        ["f.me"] = ("About me", "আমার কথা"),
        ["f.hire"] = ("Open to backend roles. Say hello:", "ব্যাকএন্ড কাজের জন্য প্রস্তুত। লিখুন:"),
        ["f.top"] = ("Back to top", "উপরে ফিরুন"),
        ["f.elsewhere"] = ("Elsewhere", "অন্য কোথাও"),
        ["f.all"] = ("All writing", "সব লেখা"),
        ["f.feeds"] = ("RSS feeds", "RSS ফিড"),
        ["f.built"] = ("Built with", "বানানো হয়েছে"),
        ["email"] = ("Email", "ইমেইল"),

    };

    public static string T(string key, string lang) =>
        Strings.TryGetValue(key, out var s) ? (lang == "bn" ? s.Bn : s.En) : key;

    public static string Digits(string value, string lang)
    {
        if (lang != "bn")
        {
            return value;
        }

        return string.Create(value.Length, value, (span, src) =>
        {
            for (int i = 0; i < src.Length; i++)
            {
                char c = src[i];
                span[i] = c is >= '0' and <= '9' ? (char)('০' + (c - '0')) : c;
            }
        });
    }

    public static string Digits(int value, string lang) => Digits(value.ToString(CultureInfo.InvariantCulture), lang);

    /// <summary>"November 2026" or "নভেম্বর ২০২৬". Most of the site needs no more than this.</summary>
    public static string Date(DateTime date, string lang) => lang == "bn"
        ? $"{BnMonths[date.Month - 1]} {Digits(date.Year, lang)}"
        : date.ToString("MMMM yyyy", CultureInfo.InvariantCulture);

    /// <summary>"29 November 2026" or "২৯ নভেম্বর ২০২৬", only on a post's own page.</summary>
    public static string FullDate(DateTime date, string lang) => lang == "bn"
        ? $"{Digits(date.Day, lang)} {BnMonths[date.Month - 1]} {Digits(date.Year, lang)}"
        : date.ToString("d MMMM yyyy", CultureInfo.InvariantCulture);

    /// <summary>"Nov" or "নভেম্বর", for lists already grouped by year.</summary>
    public static string ShortDate(DateTime date, string lang) => lang == "bn"
        ? BnMonths[date.Month - 1]
        : date.ToString("MMM", CultureInfo.InvariantCulture);

    public static string Iso(DateTime date) => date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);

    /// <summary>Open Graph locale for a language code.</summary>
    public static string OgLocale(string lang) => lang == "bn" ? "bn_BD" : "en_US";
}
