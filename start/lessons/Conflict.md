# Resolve a Sync conflict

[All topics](../../README.md#topics) · [Previous](../csharp/sync.md)

**Preview** · The [heading and outline entry](../csharp/sync.md) both start as **Draft**. Both editors rename them before the first flush. Which edit wins?

[Try a conflict in the editor](https://miho.github.io/VMF-Tutorials/sync/). Click **Live sync** to pause. Give **Review article** different names in **Properties** and on the task board. Click **Resume**. Compare the two names in **Live mapping**, then choose which edit to keep.

[Model definition](../../VMF-Tutorial-21/src/main/vmf/eu/mihosoft/vmf/tutorial21/vmfmodel/Document.java) · [Conflict.cs](Conflict.cs)

```csharp
using var session = mapping.Open(Propagation.Both, Deletion.Reject);
heading.Title = "Introduction";
entry.Label = "Preface";
var conflict = session.Flush();
if (conflict.Ok || conflict.Writes != 0) throw new InvalidOperationException("Expected a conflict");
Console.WriteLine($"Conflict: {heading.Title} / {entry.Label} ({conflict.Writes} writes)");

heading.Title = "Draft";
if (!session.Flush().Ok) throw new InvalidOperationException("Retry failed");
Console.WriteLine("Retry: " + heading.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run this from `start`.

```sh
dotnet run --project lessons -- 13b
```

```text
Conflict: Introduction / Preface (0 writes)
Retry: Preface
```

Neither edit wins automatically. Restoring **Draft** on the document side withdraws that change. The retry carries **Preface** back from the outline.

> **Try it**
>
> Restore the outline label instead and print it after the retry.
