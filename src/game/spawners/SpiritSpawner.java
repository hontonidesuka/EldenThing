package game.spawners;

import edu.monash.fit2099.engine.actors.Actor;
import game.actor.Spirit;
import game.behaviours.SpawnBehaviour;

/**
 * Defines the behavior for spawning Spirit entities.
 * @author Clarisse Tandra
 */
public class SpiritSpawner implements SpawnBehaviour {

    /**
     * Spawns a new Spirit entity.
     * @return instance of a new Spirit actor
     */
    @Override
    public Actor spawnEntity() {
        return new Spirit();
    }

}
