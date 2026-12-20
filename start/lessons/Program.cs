if (args.Length == 0)
{
    Console.WriteLine("Choose a lesson number, e.g. dotnet run --project lessons -- 04b");
    return;
}

switch (args[0])
{
    case "01": Lessons.Build(); break;
    case "01b": Lessons.Properties(); break;
    case "02": Lessons.Observe(); break;
    case "02b": Lessons.Scope(); break;
    case "03": Lessons.Move(); break;
    case "03b": Lessons.Select(); break;
    case "03r": Lessons.Opposites(); break;
    case "03c": Lessons.Record(); break;
    case "04": Lessons.History(); break;
    case "edit":
    case "04b": Lessons.Edit(); break;
    case "04c": Lessons.Nested(); break;
    case "04d": Lessons.Failure(); break;
    case "05": Lessons.Binding(); break;
    case "06": Lessons.Traverse(); break;
    case "07": Lessons.View(); break;
    case "07b": Lessons.Copy(); break;
    case "07c": Lessons.Equality(); break;
    case "08": Lessons.References(); break;
    case "08b": Lessons.Index(); break;
    case "09": Lessons.Reflect(); break;
    case "09b": Lessons.Inspect(); break;
    case "10": Lessons.Validate(); break;
    case "10b": Lessons.Json(); break;
    case "10c": Lessons.Identity(); break;
    case "11": Lessons.Journal(); break;
    case "12": Lessons.Protobuf(args.ElementAtOrDefault(1)); break;
    case "sync":
    case "13": Lessons.Sync(); break;
    case "13b": Lessons.Conflict(); break;
    default: throw new ArgumentException($"Unknown lesson {args[0]}");
}
