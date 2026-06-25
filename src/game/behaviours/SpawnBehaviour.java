package game.behaviours;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.actors.Behaviour;

/**
 * Interface defining the behavior for spawning entities
 * @author Clarisse Tandra
 */
public interface SpawnBehaviour {

    /**
     * Spawns a new entity based on the specific behavior logic.
     * @return the Actor spawned
     */
    Actor spawnEntity();
}
