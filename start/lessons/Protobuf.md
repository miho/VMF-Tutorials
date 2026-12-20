# Protobuf snapshots

[All topics](../../README.md#topics) · [Previous](Journal.md) · [Next](../csharp/sync.md)

Write a selected track to `build/csharp.pb`. The [wire lock](../src/main/vmf/radio/vmfmodel/vmf-wire.lock) gives all four readers the same field numbers.

```csharp
var registry = ModelSnapshot.Registry;
byte[] bytes = SnapshotProtobuf.Write(player, registry);
File.WriteAllBytes("build/csharp.pb", bytes);

var input = path == null ? bytes : File.ReadAllBytes(path);
var restored = SnapshotProtobuf.Read<Playlist>(input, registry);
```

After [C# setup](../csharp/README.md#run-the-player), run [Protobuf.cs](Protobuf.cs) from `start`.

```sh
dotnet run --project lessons -- 12
```

```text
Protobuf: Daybreak
```

Run the [Java writer](../java/Protobuf.java) with `sh gradlew lesson12`, then append `build/java.pb` to the .NET command. Expect `Protobuf: Dusk`. The program also checks the selected track’s identity.
