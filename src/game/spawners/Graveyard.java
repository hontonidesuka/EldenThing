package game.spawners;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.Ground;
import edu.monash.fit2099.engine.positions.Location;
import game.behaviours.SpawnBehaviour;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Class representing the Graveyard that spawns entities
 * @author Clarisse Tandra
 */
public class Graveyard extends Ground {
    private int spawnChance;
    private SpawnBehaviour spawnBehaviour;
    private final Random random = new Random();

    /**
     * Constructor.
     * @param spawnChance the chance of spawning an entity (out of 100)
     * @param spawnBehaviour the behavior that defines what entity to spawn
     */
    public Graveyard(int spawnChance, SpawnBehaviour spawnBehaviour) {
        super('n', "Graveyard");
        this.spawnChance = spawnChance;
        this.spawnBehaviour = spawnBehaviour;
    }

    /**
     * Method called every game tick to check if an entity should be spawned.
     * Spawns entities at random available exits if the conditions are met.
     * @param location the current location of the Graveyard
     */
    @Override
    public void tick(Location location) {
        if (spawnChance > new Random().nextInt(100)) {
            List<Exit> exits = new ArrayList<>();

            for (Exit exit : location.getExits()) {
                Location destination = exit.getDestination();
                if (!destination.containsAnActor()) {
                    exits.add(exit);
                }
            }

            if (!exits.isEmpty()) {
                Exit randomExit = exits.get(random.nextInt(exits.size()));
                Location adjacent = randomExit.getDestination();

                Actor entity = spawnBehaviour.spawnEntity();
                if (entity != null) {
                    adjacent.addActor(entity);
                }
            }
        }
    }
}
