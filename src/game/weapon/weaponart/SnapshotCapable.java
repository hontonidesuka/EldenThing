/**
 * Snapshot capable interface. This is used as an abstraction for different stats to
 * an actor. This interface provides the methods to save and restore player stats
 *
 * @author Jasmine Subroto
 */
package game.weapon.weaponart;

import edu.monash.fit2099.engine.actors.Actor;

public interface SnapshotCapable {
    /**
     * saves player stats
     * @param actor actor whose attributes are being saved
     */
    void savePlayerStats(Actor actor);

    /**
     * restores player stats
     * @param actor actor whose attributes are being saved
     */
    void restorePlayerStats(Actor actor);
}
