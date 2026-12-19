if (args.Length == 0)
{
    Console.WriteLine("Choose 01 to 12, edit or sync. Example: dotnet run --project lessons -- 04");
    return;
}

switch (args[0])
{
    case "01": Lessons.Build(); break;
    case "02": Lessons.Observe(); break;
    case "03": Lessons.Move(); break;
    case "04": Lessons.History(); break;
    case "05": Lessons.Binding(); break;
    case "06": Lessons.Traverse(); break;
    case "07": Lessons.Copy(); break;
    case "08": Lessons.References(); break;
    case "09": Lessons.Reflect(); break;
    case "10": Lessons.Validate(); break;
    case "11": Lessons.Journal(); break;
    case "12": Lessons.Protobuf(args.ElementAtOrDefault(1)); break;
    case "edit": Lessons.Edit(); break;
    case "sync": Lessons.Sync(); break;
    default: throw new ArgumentException("Expected 01 to 12, edit or sync");
}
