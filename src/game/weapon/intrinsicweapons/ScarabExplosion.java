// In ScarabExplosion.java
package game.weapon.intrinsicweapons;

import edu.monash.fit2099.engine.actors.Actor;
import edu.monash.fit2099.engine.displays.Display;
import edu.monash.fit2099.engine.positions.Exit;
import edu.monash.fit2099.engine.positions.GameMap;
import edu.monash.fit2099.engine.positions.Location;
import edu.monash.fit2099.engine.weapons.IntrinsicWeapon;
import game.item.CrimsonTear;

import java.util.Iterator;

public class ScarabExplosion extends IntrinsicWeapon {
    Display display = new Display();
    public ScarabExplosion() {
        super(25, "explodes", 100);
    }
    @Override
    public String attack(Actor attacker, Actor target, GameMap map) {
        Location attackerLocation = map.locationOf(attacker);
        int x = attackerLocation.x();
        int y = attackerLocation.y();
        hit(map.locationOf(attacker), attacker);
        map.at(x, y).addItem(new CrimsonTear());
        return String.format("%s %s %s for %d damage", attacker, verb, target, damage);
    }

    private String hit(Location currentLocation, Actor actor) {
        Iterator allExits = currentLocation.getExits().iterator();

        while(allExits.hasNext()) {
            Exit exit = (Exit)allExits.next();
            Actor adjacent = exit.getDestination().getActor();
            // checks for actors adjacent to scarab
            if (adjacent != null) {
                adjacent.hurt(this.damage);
                display.println("Explosion hurts " + adjacent);
            }
        }
        return (actor + "'s death results in an explosion");
    }
}