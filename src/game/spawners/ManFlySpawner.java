package game.spawners;

import edu.monash.fit2099.engine.actors.Actor;
import game.actor.ManFly;
import game.behaviours.SpawnBehaviour;

/**
 * Defines the behavior for spawning ManFlys.
 * @author Clarisse Tandra
 */
public class ManFlySpawner implements SpawnBehaviour {

    /**
     * Spawns a new ManFly.
     * @return instance of a new ManFly actor
     */
    @Override
    public Actor spawnEntity() {
        return new ManFly();
    }

}
