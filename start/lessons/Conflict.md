# Resolve a conflict

[Playlist lessons](../../README.md#playlist-lessons) · [Previous](../csharp/sync.md) · [Exchange playlists](../README.md#exchange-a-playlist)

**Preview** · Two [linked players](../csharp/sync.md) start with **Dusk**. Both rename track `t2` before the session flushes. Which title wins?

```csharp
using var session = rules.Open(Propagation.Both, Deletion.Reject);
a.Title = "Dawn";
b.Title = "Night";
var conflict = session.Flush();
if (conflict.Ok || conflict.Writes != 0) throw new InvalidOperationException("Expected a conflict");
Console.WriteLine($"Conflict: {conflict.Writes} writes");

a.Title = "Dusk"; // Withdraw the left edit. The right edit is still pending.
if (!session.Flush().Ok) throw new InvalidOperationException("Retry failed");
Console.WriteLine("Retry: " + a.Title);
```

After [C# setup](../csharp/README.md#run-the-player), run [Conflict.cs](Conflict.cs) from `start`.

```sh
dotnet run --project lessons -- 13b
```

```text
Conflict: 0 writes
Retry: Night
```

The first flush leaves both edits pending. Restoring **Dusk** on the left withdraws that edit. The retry carries **Night** from right to left.
