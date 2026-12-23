using System.Text.Encodings.Web;
using System.Text.Json;
using System.Text.Json.Nodes;
using Flow;
using Mihosoft.Vmf.Runtime;

var file = JsonNode.Parse(File.ReadAllText(args[0]))!;
var frames = file["frames"]!.AsArray();
var id = file["checkpointId"]!.GetValue<string>();
var binding = new JournalBinding("flow", 1, Id);
var live = ModelSnapshot.Read<Diagram>(file["checkpoint"]!.ToJsonString());
int sequence = 0;
foreach (var entry in frames)
{
    var journal = JournalJson.Read(entry!["journal"]!.ToJsonString());
    live = JournalReplayer.Replay(live, binding, id, sequence++, journal, ModelSnapshot.Registry);
}

using var recorder = JournalRecorder<Diagram>.Open(live, ModelSnapshot.Registry, binding, id, sequence);
var step = live.Steps[0]!;
live.Edit(() =>
{
    step.Name = args[2];
    step.X += 80;
    step.Y += 40;
});
frames.Add(new JsonObject {
    ["label"] = "C# · " + args[2],
    ["journal"] = JsonNode.Parse(JournalJson.Write(recorder.Finish()))
});
File.WriteAllText(args[1], file.ToJsonString());

static string Id(object item) => item switch
{
    Step s => "step/" + s.Id,
    Arrow a => "arrow/" + JsonSerializer.Serialize(new[] { a.From!.Id, a.To!.Id },
        new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping }),
    Diagram => "diagram",
    _ => throw new ArgumentException("Expected a Flow object")
};
