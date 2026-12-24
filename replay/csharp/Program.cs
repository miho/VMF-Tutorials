using System.Text.Json.Nodes;
using Flow;
using Mihosoft.Vmf.Runtime;

var file = JsonNode.Parse(File.ReadAllText(args[0]))!;
var frames = file["frames"]!.AsArray();
var id = file["checkpointId"]!.GetValue<string>();
var binding = ModelSnapshot.CreateJournalBinding("flow", 2);
var live = ModelSnapshot.Read<Diagram>(file["checkpoint"]!.ToJsonString());
int sequence = 0;
foreach (var entry in frames)
{
    var journal = JournalJson.Read(entry!["journal"]!.ToJsonString());
    live = JournalReplayer.Replay(live, binding, id, sequence++, journal, ModelSnapshot.Registry);
}

using var recorder = JournalRecorder<Diagram>.Open(live, ModelSnapshot.Registry, binding, id, sequence);
var step = live.Steps[0]!;
live.AtomicEdit(() =>
{
    step.Name = args[2];
    step.X += 80;
    step.Y += 40;
    step.RequireValid();
});
frames.Add(new JsonObject {
    ["label"] = "C# · " + args[2],
    ["journal"] = JsonNode.Parse(JournalJson.Write(recorder.PublishSegment() ?? throw new InvalidOperationException()))
});
File.WriteAllText(args[1], file.ToJsonString());
