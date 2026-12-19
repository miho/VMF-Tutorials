# Protobuf snapshots

[C# lessons](../../README.md#c-lessons) · [Previous](Journal.md) · [Next](../csharp/sync.md)

Use the checked-in [wire lock](../src/main/vmf/radio/vmfmodel/vmf-wire.lock) to give Java and C# the same Protobuf field numbers. Here `player` contains a single selected track.

```csharp
var registry = ModelSnapshot.Registry;
byte[] bytes = SnapshotProtobuf.Write(player, registry);
File.WriteAllBytes("build/csharp.pb", bytes);

var restored = SnapshotProtobuf.Read<Playlist>(bytes, registry);
```

After [C# setup](../csharp/README.md#run-the-player), run [Protobuf.cs](Protobuf.cs) from `start`.

```sh
dotnet run --project lessons -- 12
```

```text
Protobuf: Daybreak
```

To read [Java’s playlist](../java/Protobuf.java), run `sh gradlew protobuf` (Windows `.\gradlew.bat protobuf`), then `dotnet run --project lessons -- 12 build/java.pb`. Expect `Protobuf: Dusk`. Both programs check that the selection points to the track in the list.
